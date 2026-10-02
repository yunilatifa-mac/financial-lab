import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const usernameSchema = z.string().trim().toLowerCase().regex(/^[a-z0-9._-]{3,30}$/);
const passwordSchema = z.string().min(6).max(72);
const studentPasswordSchema = z.string()
  .min(8, "Password minimal 8 karakter.")
  .max(72)
  .regex(/[A-Za-z]/, "Password harus memiliki huruf.")
  .regex(/[0-9]/, "Password harus memiliki angka.");
const emailFor = (username: string) => `${username}@siswa.cerdasfinansial.app`;
const adminEmailFor = (username: string) => `${username}@admin.cerdasfinansial.app`;

const registerSchema = z.object({
  username: usernameSchema,
  password: studentPasswordSchema,
  displayName: z.string().trim().min(1).max(40),
  className: z.string().trim().min(1).max(20),
  allowanceAmount: z.number().int().min(0).max(10_000_000),
  allowancePeriod: z.enum(["harian", "mingguan"]),
});

async function safeEqual(a: string, b: string) {
  const encoder = new TextEncoder();
  const [left, right] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b)),
  ]);
  const x = new Uint8Array(left);
  const y = new Uint8Array(right);
  let diff = 0;
  for (let index = 0; index < x.length; index += 1) diff |= (x[index] ?? 0) ^ (y[index] ?? 0);
  return diff === 0;
}

export const registerStudent = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => registerSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = emailFor(data.username);
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: data.password,
      email_confirm: true,
      user_metadata: { username: data.username, display_name: data.displayName },
    });
    if (error || !created.user) {
      const message = error?.message.toLowerCase() ?? "";
      if (message.includes("already")) throw new Error("Username sudah digunakan. Pilih username lain.");
      if (message.includes("weak") || message.includes("easy to guess") || message.includes("pwned")) {
        throw new Error("Password terlalu mudah ditebak. Gunakan minimal 8 karakter dengan huruf, angka, dan kombinasi yang tidak umum.");
      }
      throw new Error("Pendaftaran belum berhasil. Coba lagi.");
    }
    const userId = created.user.id;
    const { error: profileError } = await supabaseAdmin.from("profiles").insert({
      user_id: userId,
      username: data.username,
      display_name: data.displayName,
      class_name: data.className,
      allowance_amount: data.allowanceAmount,
      allowance_period: data.allowancePeriod,
    });
    if (profileError) {
      await supabaseAdmin.auth.admin.deleteUser(userId);
      throw new Error("Profil siswa belum dapat dibuat.");
    }
    await Promise.all([
      supabaseAdmin.from("user_roles").insert({ user_id: userId, role: "student" }),
      supabaseAdmin.from("student_activity_logs").insert({ user_id: userId, activity_type: "registration", activity_label: "Siswa terdaftar" }),
      supabaseAdmin.from("financial_snapshots").insert({ user_id: userId, balance: 0, period: data.allowancePeriod }),
    ]);
    return { email };
  });

export const prepareAdminLogin = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ username: usernameSchema, password: passwordSchema }).parse(input))
  .handler(async ({ data }) => {
    const expectedUsername = process.env["SUPER_ADMIN_USERNAME"];
    const expectedPassword = process.env["SUPER_ADMIN_PASSWORD"];
    if (!expectedUsername || !expectedPassword) throw new Error("Akses admin belum dikonfigurasi.");
    const valid = await safeEqual(data.username, expectedUsername.toLowerCase()) && await safeEqual(data.password, expectedPassword);
    if (!valid) throw new Error("Username atau password tidak sesuai.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = adminEmailFor(expectedUsername.toLowerCase());
    const sessionPassword = `${crypto.randomUUID()}Aa7!`;
    const { data: users } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    let user = users.users.find((item) => item.email === email);
    if (!user) {
      const { data: created, error } = await supabaseAdmin.auth.admin.createUser({ email, password: sessionPassword, email_confirm: true, user_metadata: { username: expectedUsername, display_name: "Super Admin" } });
      if (error || !created.user) throw new Error("Akun admin belum dapat disiapkan.");
      user = created.user;
    } else {
      const { data: updated, error } = await supabaseAdmin.auth.admin.updateUserById(user.id, { password: sessionPassword });
      if (error || !updated.user) throw new Error("Akun admin belum dapat diperbarui.");
      user = updated.user;
    }
    await Promise.all([
      supabaseAdmin.from("profiles").upsert({ user_id: user.id, username: expectedUsername.toLowerCase(), display_name: "Super Admin", class_name: "Guru", allowance_amount: 0, allowance_period: "harian" }),
      supabaseAdmin.from("user_roles").upsert({ user_id: user.id, role: "admin" }, { onConflict: "user_id,role" }),
    ]);
    return { email, sessionPassword };
  });

export const getMyProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.from("profiles").select("username,display_name,class_name,allowance_amount,allowance_period,savings_balance,dream_target").eq("user_id", context.userId).single();
    if (error || !data) throw new Error("Profil tidak ditemukan.");
    await context.supabase.from("student_activity_logs").insert({ user_id: context.userId, activity_type: "login", activity_label: "Siswa masuk aplikasi" });
    return data;
  });

export const checkAdminAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    return { isAdmin: data?.role === "admin" };
  });

export const getAdminDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: role } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (!role) throw new Error("Akses khusus admin.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [profiles, logs, snapshots, withdrawals, quizAttempts] = await Promise.all([
      supabaseAdmin.from("profiles").select("user_id,username,display_name,class_name,allowance_amount,allowance_period,dream_target,savings_balance,last_active_at,created_at").neq("user_id", context.userId).order("created_at", { ascending: false }),
      supabaseAdmin.from("student_activity_logs").select("id,user_id,activity_type,activity_label,metadata,created_at").order("created_at", { ascending: false }).limit(1000),
      supabaseAdmin.from("financial_snapshots").select("user_id,balance,period,recorded_at").order("recorded_at", { ascending: true }).limit(500),
      supabaseAdmin.from("withdrawal_requests").select("id,user_id,amount,reason,status,created_at").order("created_at", { ascending: false }),
      supabaseAdmin.from("quiz_attempts").select("id,user_id,level,attempt_number,literacy_score,numeracy_score,integration_score,total_score,passed,practice_areas,points,completed_at").order("completed_at", { ascending: false }).limit(1000),
    ]);
    if (profiles.error || logs.error || snapshots.error || withdrawals.error || quizAttempts.error) throw new Error("Data dashboard belum dapat dimuat.");
    return { profiles: profiles.data ?? [], logs: logs.data ?? [], snapshots: snapshots.data ?? [], withdrawals: withdrawals.data ?? [], quizAttempts: quizAttempts.data ?? [] };
  });

export const reviewWithdrawal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid(), status: z.enum(["approved", "rejected"]) }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: role } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (!role) throw new Error("Akses khusus admin.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("withdrawal_requests").update({ status: data.status, reviewed_by: context.userId, reviewed_at: new Date().toISOString() }).eq("id", data.id).eq("status", "pending");
    if (error) throw new Error("Persetujuan belum tersimpan.");
    return { ok: true };
  });

export const deleteStudentAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ userId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: callerRole } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (!callerRole) throw new Error("Akses khusus admin.");
    if (data.userId === context.userId) throw new Error("Akun admin tidak dapat dihapus dari daftar siswa.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: targetRoles, error: rolesError } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", data.userId);
    if (rolesError) throw new Error("Peran akun belum dapat diperiksa.");
    if (targetRoles?.some((item) => item.role === "admin")) throw new Error("Akun admin tidak dapat dihapus.");
    if (!targetRoles?.some((item) => item.role === "student")) throw new Error("Akun siswa tidak ditemukan.");

    const deletions = await Promise.all([
      supabaseAdmin.from("withdrawal_requests").delete().eq("user_id", data.userId),
      supabaseAdmin.from("quiz_attempts").delete().eq("user_id", data.userId),
      supabaseAdmin.from("financial_snapshots").delete().eq("user_id", data.userId),
      supabaseAdmin.from("student_activity_logs").delete().eq("user_id", data.userId),
      supabaseAdmin.from("profiles").delete().eq("user_id", data.userId),
    ]);
    if (deletions.some((result) => result.error)) throw new Error("Data siswa belum dapat dihapus sepenuhnya.");

    const { error: roleDeleteError } = await supabaseAdmin.from("user_roles").delete().eq("user_id", data.userId);
    if (roleDeleteError) throw new Error("Peran siswa belum dapat dihapus.");
    const { error: accountError } = await supabaseAdmin.auth.admin.deleteUser(data.userId);
    if (accountError) {
      await supabaseAdmin.from("user_roles").insert({ user_id: data.userId, role: "student" });
      throw new Error("Akun masuk siswa belum dapat dihapus.");
    }
    return { ok: true };
  });

export const resetStudentPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ userId: z.string().uuid(), temporaryPassword: passwordSchema }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: callerRole } = await context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (!callerRole) throw new Error("Akses khusus guru dan super admin.");
    if (data.userId === context.userId) throw new Error("Password admin tidak dapat diubah dari daftar siswa.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: targetRoles, error: rolesError } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", data.userId);
    if (rolesError) throw new Error("Peran akun belum dapat diperiksa.");
    if (targetRoles?.some((item) => item.role === "admin")) throw new Error("Password akun admin tidak dapat diubah.");
    if (!targetRoles?.some((item) => item.role === "student")) throw new Error("Akun siswa tidak ditemukan.");

    const { data: updated, error } = await supabaseAdmin.auth.admin.updateUserById(data.userId, { password: data.temporaryPassword });
    if (error || !updated.user) throw new Error("Password siswa belum dapat direset.");
    await supabaseAdmin.from("student_activity_logs").insert({
      user_id: data.userId,
      activity_type: "password_reset",
      activity_label: "Password siswa direset oleh guru",
      metadata: { resetBy: context.userId },
    });
    return { ok: true };
  });

export { emailFor };
