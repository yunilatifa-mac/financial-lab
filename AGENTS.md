<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Catat setoran siswa sebagai `savings_deposit` di log aktivitas agar checklist tetap terkait akun tanpa tabel baru.
- Gunakan `student_activity_logs` untuk progres bab dan aktivitas fitur siswa agar ruang guru mendapat satu sumber audit yang terkait akun.
- Simpan hasil latihan akhir bab sebagai metadata `chapter_completed` agar progres dan nilai latihan tetap satu sumber audit.
- Saat Lovable AI tidak dapat menghasilkan keluaran, tampilkan panduan belajar deterministik dan beri tahu siswa bahwa layanan AI sedang dijeda agar aktivitas tidak buntu.
- Keep the income/expense evaluation as an append-only `finance_entry` activity ledger, separate from piggy-bank balances; validate metadata and derive totals from the full account history so evaluation never changes savings or double-counts deposits.
