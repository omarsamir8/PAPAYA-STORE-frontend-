"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  Archive, ArrowDownToLine, ArrowUpRight, Check, CheckCircle2, Clock3,
  ExternalLink, FileText, Mail, MessageSquare, Plus, RefreshCw, Search,
  Send, Trash2, Users, X,
} from "lucide-react";
import { api, formatDate } from "@/lib/api";

type BlogPost = { _id: string; title: string; slug: string; excerpt: string; content: string; category: string; image: string; status: "draft" | "published"; featured: boolean; createdAt: string; updatedAt: string; publishedAt?: string };
type ContactMessage = { _id: string; name: string; email: string; subject: string; message: string; status: "new" | "read" | "replied" | "archived"; createdAt: string };
type Subscriber = { _id: string; email: string; status: "subscribed" | "unsubscribed"; createdAt: string; subscribedAt?: string; unsubscribedAt?: string };
type ApiList<T> = { data: Record<string, T[]> };

function AdminHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <header className="admin-page-heading"><div><div className="admin-eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action && <div className="admin-heading-actions">{action}</div>}</header>;
}

function Summary({ items }: { items: { label: string; value: number | string; icon: ReactNode; tone?: string }[] }) {
  return <div className="admin-stats-grid admin-stats-four">{items.map((item) => <article className="admin-stat-card" key={item.label}><div className="admin-stat-top"><span className={`admin-stat-icon ${item.tone || "sage"}`}>{item.icon}</span></div><strong className="admin-stat-value">{item.value}</strong><div className="admin-stat-label">{item.label}</div></article>)}</div>;
}

function Toolbar({ query, setQuery, refresh, filter }: { query: string; setQuery: (value: string) => void; refresh: () => void; filter?: ReactNode }) {
  return <div className="admin-table-toolbar"><label className="admin-table-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search records…" /></label><div className="content-toolbar-actions">{filter}<button type="button" className="admin-button secondary" onClick={refresh}><RefreshCw size={14} /> Refresh</button></div></div>;
}

function Message({ children, success = false }: { children: string; success?: boolean }) {
  return <div role="status" className={`content-flash ${success ? "success" : "error"}`}>{success ? <CheckCircle2 size={16} /> : <span>!</span>}{children}</div>;
}

function ConfirmDialog({ title, detail, busy, onCancel, onConfirm }: { title: string; detail: string; busy: boolean; onCancel: () => void; onConfirm: () => void }) {
  return <div className="content-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel(); }}><section role="alertdialog" aria-modal="true" className="content-confirm-dialog"><span className="content-confirm-icon"><Trash2 size={19} /></span><h2>{title}</h2><p>{detail}</p><div><button type="button" className="admin-button secondary" onClick={onCancel}>Cancel</button><button type="button" className="admin-button content-danger-button" disabled={busy} onClick={onConfirm}>{busy ? "Deleting…" : "Delete permanently"}</button></div></section></div>;
}

export function AdminBlogView() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [editor, setEditor] = useState<BlogPost | null | false>(false);
  const [remove, setRemove] = useState<BlogPost | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api<ApiList<BlogPost>>("/blog/admin/all?limit=200")
      .then((result) => setPosts(result.data.posts || []))
      .catch((reason) => setError((reason as Error).message))
      .finally(() => setLoading(false));
  }, []);
  const refresh = () => { setLoading(true); setError(""); load(); };
  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => posts.filter((post) => (status === "all" || post.status === status) && `${post.title} ${post.category} ${post.excerpt}`.toLowerCase().includes(query.toLowerCase())), [posts, query, status]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = new FormData(form);
    payload.set("featured", String((form.elements.namedItem("featured") as HTMLInputElement).checked));
    setBusy(true); setNotice("");
    try {
      await api(editor ? `/blog/${editor._id}` : "/blog", { method: editor ? "PATCH" : "POST", body: payload });
      setEditor(false); setNotice(editor ? "The article was updated." : "The article was created."); refresh();
    } catch (reason) { setNotice((reason as Error).message); }
    finally { setBusy(false); }
  }

  async function togglePublish(post: BlogPost) {
    setBusy(true); setNotice("");
    try { await api(`/blog/${post._id}`, { method: "PATCH", body: JSON.stringify({ status: post.status === "published" ? "draft" : "published" }) }); setNotice(post.status === "published" ? "The article is now a draft." : "The article is live on the storefront."); refresh(); }
    catch (reason) { setNotice((reason as Error).message); }
    finally { setBusy(false); }
  }

  async function deletePost() {
    if (!remove) return;
    setBusy(true);
    try { await api(`/blog/${remove._id}`, { method: "DELETE" }); setRemove(null); setNotice("The article was deleted."); refresh(); }
    catch (reason) { setNotice((reason as Error).message); }
    finally { setBusy(false); }
  }

  return <div className="content-admin-page"><AdminHeading eyebrow="CONTENT STUDIO" title="Blog articles" description="Write, edit, publish and feature stories in the PAPAYA journal." action={<button type="button" className="admin-button primary" onClick={() => setEditor(null)}><Plus size={15} /> New article</button>} />
    <Summary items={[{ label: "All articles", value: posts.length, icon: <FileText size={18} /> }, { label: "Published", value: posts.filter((post) => post.status === "published").length, icon: <Check size={18} />, tone: "blue" }, { label: "Drafts", value: posts.filter((post) => post.status === "draft").length, icon: <Clock3 size={18} />, tone: "gold" }, { label: "Featured", value: posts.filter((post) => post.featured).length, icon: <ArrowUpRight size={18} />, tone: "lavender" }]} />
    {notice && <Message success={!error} >{notice}</Message>}{error && <Message>{error}</Message>}
    {editor !== false && <form className="content-editor" onSubmit={save}><header><div><span className="admin-eyebrow">ARTICLE EDITOR</span><h2>{editor ? "Edit article" : "Create an article"}</h2><p>Complete the story details, then save it as a draft or publish it.</p></div><button type="button" className="content-icon-button" aria-label="Close editor" onClick={() => setEditor(false)}><X size={17} /></button></header><div className="content-editor-grid"><label>Article title<input name="title" required maxLength={160} defaultValue={editor?.title || ""} placeholder="A clear, inviting title" /><small>The URL slug is generated automatically from this title.</small></label><label>Category<input name="category" required maxLength={60} defaultValue={editor?.category || ""} placeholder="Recipes, Nutrition…" /></label><label>Cover image URL<input name="image" type="url" defaultValue={editor?.image || ""} placeholder="Optional if you upload an image below" /></label><label>Upload cover image<input name="imageUpload" type="file" accept="image/*" /><small>{editor ? "Choose a new file to replace the current cover." : "Upload an image or provide its URL above."}</small></label><label className="wide">Short introduction<textarea name="excerpt" required maxLength={320} rows={2} defaultValue={editor?.excerpt || ""} placeholder="A short summary shown on the journal card" /></label><label className="wide">Full article<textarea name="content" required rows={10} defaultValue={editor?.content || ""} placeholder="Write the complete article. Separate paragraphs with a blank line." /></label><label>Publication status<select name="status" defaultValue={editor?.status || "draft"}><option value="draft">Draft</option><option value="published">Published</option></select></label><label className="content-featured-toggle"><input name="featured" type="checkbox" defaultChecked={editor?.featured || false} /><span><strong>Feature this story</strong><small>Show it in the journal spotlight.</small></span></label></div><footer><button type="button" className="admin-button secondary" onClick={() => setEditor(false)}>Cancel</button><button type="submit" className="admin-button primary" disabled={busy}>{busy ? "Saving…" : editor ? "Save article" : "Create article"}</button></footer></form>}
    {remove && <ConfirmDialog title="Delete this article?" detail={`“${remove.title}” will be permanently removed from the journal.`} busy={busy} onCancel={() => setRemove(null)} onConfirm={deletePost} />}
    <section className="admin-panel content-admin-panel"><div className="admin-panel-heading"><div><h2>Journal library</h2><p>{filtered.length} articles</p></div></div><Toolbar query={query} setQuery={setQuery} refresh={refresh} filter={<select aria-label="Filter by publication status" className="content-filter-select" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option><option value="published">Published</option><option value="draft">Drafts</option></select>} />
      {loading ? <div className="content-loading"><RefreshCw size={18} className="api-spin" /> Loading articles…</div> : error ? <div className="content-empty">Couldn&apos;t load blog articles.</div> : filtered.length ? <div className="content-post-list">{filtered.map((post) => <article key={post._id} className="content-post-row"><span className="content-post-image">{post.image && <Image src={post.image} alt="" fill unoptimized sizes="120px" />}</span><div className="content-post-main"><div className="content-post-tags"><span className={`content-status ${post.status}`}>{post.status}</span><span>{post.category}</span>{post.featured && <span className="content-featured-tag">Featured</span>}</div><h3>{post.title}</h3><p>{post.excerpt}</p><small>Updated {formatDate(post.updatedAt || post.createdAt)} · /blog/{post.slug}</small></div><div className="content-row-actions">{post.status === "published" && <a className="content-icon-button" href={`/blog/${post.slug}`} target="_blank" rel="noreferrer" aria-label="View article"><ExternalLink size={15} /></a>}<button type="button" className="content-icon-button" onClick={() => setEditor(post)} aria-label="Edit article">Edit</button><button type="button" className="content-action-link" disabled={busy} onClick={() => togglePublish(post)}>{post.status === "published" ? "Unpublish" : "Publish"}</button><button type="button" className="content-icon-button danger" onClick={() => setRemove(post)} aria-label="Delete article"><Trash2 size={15} /></button></div></article>)}</div> : <div className="content-empty"><FileText size={23} /><strong>No articles match this view.</strong><span>Create an article to start your journal.</span></div>}</section>
  </div>;
}

export function AdminMessagesView() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [remove, setRemove] = useState<ContactMessage | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => { api<ApiList<ContactMessage>>("/contact/messages?limit=500").then((result) => setMessages(result.data.messages || [])).catch((reason) => setError((reason as Error).message)).finally(() => setLoading(false)); }, []);
  const refresh = () => { setLoading(true); setError(""); load(); };
  useEffect(() => { load(); }, [load]);
  const filtered = useMemo(() => messages.filter((item) => (filter === "all" || item.status === filter) && `${item.name} ${item.email} ${item.subject} ${item.message}`.toLowerCase().includes(query.toLowerCase())), [messages, filter, query]);

  async function updateStatus(message: ContactMessage, status: ContactMessage["status"]) {
    setBusy(true); setNotice("");
    try { const result = await api<{ data: { message: ContactMessage } }>(`/contact/messages/${message._id}`, { method: "PATCH", body: JSON.stringify({ status }) }); setMessages((current) => current.map((item) => item._id === message._id ? result.data.message : item)); setSelected(result.data.message); setNotice("Message status updated."); }
    catch (reason) { setNotice((reason as Error).message); }
    finally { setBusy(false); }
  }
  async function deleteMessage() {
    if (!remove) return;
    setBusy(true);
    try { await api(`/contact/messages/${remove._id}`, { method: "DELETE" }); setMessages((current) => current.filter((item) => item._id !== remove._id)); if (selected?._id === remove._id) setSelected(null); setRemove(null); setNotice("Message deleted."); }
    catch (reason) { setNotice((reason as Error).message); }
    finally { setBusy(false); }
  }

  return <div className="content-admin-page"><AdminHeading eyebrow="CUSTOMER CARE" title="Contact messages" description="Read and organize messages submitted through the storefront contact form." />
    <Summary items={[{ label: "All messages", value: messages.length, icon: <MessageSquare size={18} /> }, { label: "New", value: messages.filter((item) => item.status === "new").length, icon: <Mail size={18} />, tone: "peach" }, { label: "Replied", value: messages.filter((item) => item.status === "replied").length, icon: <CheckCircle2 size={18} />, tone: "blue" }, { label: "Archived", value: messages.filter((item) => item.status === "archived").length, icon: <Archive size={18} />, tone: "lavender" }]} />
    {notice && <Message success={!error}>{notice}</Message>}{error && <Message>{error}</Message>}
    {remove && <ConfirmDialog title="Delete this message?" detail={`The message from ${remove.name} will be permanently removed.`} busy={busy} onCancel={() => setRemove(null)} onConfirm={deleteMessage} />}
    {selected && <div className="content-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><section role="dialog" aria-modal="true" aria-labelledby="message-title" className="content-detail-modal"><header><span className="content-status-icon"><MessageSquare size={18} /></span><button type="button" className="content-icon-button" aria-label="Close message" onClick={() => setSelected(null)}><X size={17} /></button><span className="admin-eyebrow">INBOX MESSAGE · {formatDate(selected.createdAt)}</span><h2 id="message-title">{selected.subject || "General inquiry"}</h2><p>From {selected.name} · <a href={`mailto:${selected.email}`}>{selected.email}</a></p></header><div className="content-message-body">{selected.message}</div><footer className="content-detail-actions"><a className="admin-button" href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject || "General inquiry"}`)}`}><Send size={14} /> Reply by email</a><select aria-label="Message status" value={selected.status} onChange={(event) => updateStatus(selected, event.target.value as ContactMessage["status"])} disabled={busy}><option value="new">New</option><option value="read">Read</option><option value="replied">Replied</option><option value="archived">Archived</option></select><button type="button" className="admin-button secondary" onClick={() => setRemove(selected)}><Trash2 size={14} /> Delete</button></footer></section></div>}
    <section className="admin-panel content-admin-panel"><div className="admin-panel-heading"><div><h2>Inbox</h2><p>{filtered.length} messages</p></div></div><Toolbar query={query} setQuery={setQuery} refresh={refresh} filter={<select aria-label="Filter messages by status" className="content-filter-select" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">All messages</option><option value="new">New</option><option value="read">Read</option><option value="replied">Replied</option><option value="archived">Archived</option></select>} />{loading ? <div className="content-loading"><RefreshCw size={18} className="api-spin" /> Loading inbox…</div> : error ? <div className="content-empty">Couldn&apos;t load messages.</div> : filtered.length ? <div className="content-inbox">{filtered.map((message) => <button type="button" key={message._id} className={`content-inbox-row ${message.status === "new" ? "unread" : ""}`} onClick={() => { setSelected(message); if (message.status === "new") updateStatus(message, "read"); }}><span className="content-inbox-avatar">{message.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</span><span className="content-inbox-copy"><span><strong>{message.name}</strong><small>{formatDate(message.createdAt)}</small></span><b>{message.subject || "General inquiry"}</b><span>{message.message}</span></span><span className={`content-status ${message.status}`}>{message.status}</span></button>)}</div> : <div className="content-empty"><Mail size={23} /><strong>Your inbox is clear.</strong><span>New storefront messages will appear here.</span></div>}</section>
  </div>;
}

export function AdminNewsletterView() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [remove, setRemove] = useState<Subscriber | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => { api<ApiList<Subscriber>>("/newsletter/admin/all?limit=1000").then((result) => setSubscribers(result.data.subscribers || [])).catch((reason) => setError((reason as Error).message)).finally(() => setLoading(false)); }, []);
  const refresh = () => { setLoading(true); setError(""); load(); };
  useEffect(() => { load(); }, [load]);
  const filtered = useMemo(() => subscribers.filter((item) => (filter === "all" || item.status === filter) && item.email.toLowerCase().includes(query.toLowerCase())), [subscribers, filter, query]);
  async function updateStatus(subscriber: Subscriber) {
    const status = subscriber.status === "subscribed" ? "unsubscribed" : "subscribed";
    setBusy(true); setNotice("");
    try { const result = await api<{ data: { subscriber: Subscriber } }>(`/newsletter/${subscriber._id}`, { method: "PATCH", body: JSON.stringify({ status }) }); setSubscribers((current) => current.map((item) => item._id === subscriber._id ? result.data.subscriber : item)); setNotice(status === "subscribed" ? "Subscription reactivated." : "Subscriber unsubscribed."); }
    catch (reason) { setNotice((reason as Error).message); }
    finally { setBusy(false); }
  }
  async function deleteSubscriber() {
    if (!remove) return;
    setBusy(true);
    try { await api(`/newsletter/${remove._id}`, { method: "DELETE" }); setSubscribers((current) => current.filter((item) => item._id !== remove._id)); setRemove(null); setNotice("Subscriber removed."); }
    catch (reason) { setNotice((reason as Error).message); }
    finally { setBusy(false); }
  }
  function exportCsv() {
    const rows = [["Email", "Status", "Joined", "Unsubscribed"], ...filtered.map((item) => [item.email, item.status, item.createdAt, item.unsubscribedAt || ""])];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "papaya-newsletter-subscribers.csv"; anchor.click(); URL.revokeObjectURL(url);
  }

  return <div className="content-admin-page"><AdminHeading eyebrow="AUDIENCE" title="Newsletter subscribers" description="Manage newsletter consent and export your current audience." action={<button type="button" className="admin-button secondary" onClick={exportCsv} disabled={!filtered.length}><ArrowDownToLine size={15} /> Export CSV</button>} />
    <Summary items={[{ label: "All contacts", value: subscribers.length, icon: <Users size={18} /> }, { label: "Subscribed", value: subscribers.filter((item) => item.status === "subscribed").length, icon: <CheckCircle2 size={18} />, tone: "blue" }, { label: "Unsubscribed", value: subscribers.filter((item) => item.status === "unsubscribed").length, icon: <X size={18} />, tone: "peach" }, { label: "Active consent share", value: subscribers.length ? `${Math.round(subscribers.filter((item) => item.status === "subscribed").length / subscribers.length * 100)}%` : "0%", icon: <ArrowUpRight size={18} />, tone: "lavender" }]} />
    {notice && <Message success={!error}>{notice}</Message>}{error && <Message>{error}</Message>}{remove && <ConfirmDialog title="Remove this subscriber?" detail={`${remove.email} will be permanently deleted from your audience records.`} busy={busy} onCancel={() => setRemove(null)} onConfirm={deleteSubscriber} />}
    <section className="admin-panel content-admin-panel"><div className="admin-panel-heading"><div><h2>Your audience</h2><p>{filtered.length} email addresses</p></div></div><Toolbar query={query} setQuery={setQuery} refresh={refresh} filter={<select aria-label="Filter subscribers by status" className="content-filter-select" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">All contacts</option><option value="subscribed">Subscribed</option><option value="unsubscribed">Unsubscribed</option></select>} />{loading ? <div className="content-loading"><RefreshCw size={18} className="api-spin" /> Loading subscribers…</div> : error ? <div className="content-empty">Couldn&apos;t load subscribers.</div> : filtered.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>EMAIL ADDRESS</th><th>STATUS</th><th>JOINED</th><th>LAST CONSENT UPDATE</th><th /></tr></thead><tbody>{filtered.map((subscriber) => <tr key={subscriber._id}><td><a className="content-email-link" href={`mailto:${subscriber.email}`}><Mail size={14} /> {subscriber.email}</a></td><td><span className={`content-status ${subscriber.status}`}>{subscriber.status}</span></td><td>{formatDate(subscriber.createdAt)}</td><td>{subscriber.status === "subscribed" ? formatDate(subscriber.subscribedAt) : formatDate(subscriber.unsubscribedAt)}</td><td><div className="content-row-actions"><button type="button" className="content-action-link" disabled={busy} onClick={() => updateStatus(subscriber)}>{subscriber.status === "subscribed" ? "Unsubscribe" : "Reactivate"}</button><button type="button" className="content-icon-button danger" onClick={() => setRemove(subscriber)} aria-label="Remove subscriber"><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div> : <div className="content-empty"><Users size={23} /><strong>No subscribers found.</strong><span>Newsletter opt-ins from the storefront will appear here.</span></div>}</section>
  </div>;
}
