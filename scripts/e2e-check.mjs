const base = "http://localhost:3000";

const loginRes = await fetch(`${base}/api/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "admin@web22cen.local", password: "admin12345" }),
});
console.log("LOGIN", loginRes.status, JSON.stringify(await loginRes.json()));
const cookie = loginRes.headers.get("set-cookie")?.split(";")[0] ?? "";
if (!cookie) process.exit(1);

const createRes = await fetch(`${base}/api/posts`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Cookie: cookie },
  body: JSON.stringify({
    title: "Uji Koneksi Supabase",
    excerpt: "Artikel uji yang dibuat otomatis.",
    content: "<p>Ini artikel uji koneksi ke Supabase.</p>",
    status: "PUBLISHED",
  }),
});
const created = await createRes.json();
console.log("CREATE", createRes.status, JSON.stringify(created));
if (!createRes.ok) process.exit(1);

const pubRes = await fetch(`${base}/blog/${created.post.slug}`);
const html = await pubRes.text();
console.log("PUBLIC PAGE", pubRes.status, html.includes("Uji Koneksi Supabase"));

const delRes = await fetch(`${base}/api/posts/${created.post.id}`, {
  method: "DELETE",
  headers: { Cookie: cookie },
});
console.log("DELETE", delRes.status);

const check = await fetch(`${base}/blog/${created.post.slug}`);
console.log("AFTER DELETE", check.status);
