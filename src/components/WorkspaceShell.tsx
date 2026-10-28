import { useState, type ReactNode } from 'react';
import { PanelLeftClose, PanelLeftOpen, Search, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
type MenuItem = { id: string; label: string; icon: React.ElementType; count?: number | undefined };
export function WorkspaceShell({ title, name, email, menu, section, onSection, children }: { title: string; name: string; email: string; menu: MenuItem[]; section: string; onSection: (id: string) => void; children: ReactNode }) {
 const [collapsed, setCollapsed] = useState(false);
 return <section className={`workspace ${collapsed ? 'workspace-collapsed' : ''}`}>
  <aside className="workspace-sidebar"><div className="flex items-center gap-3 border-b border-border px-4 py-5"><img src="/sunrise.svg" width={30} height={30} alt=""/><span className="sidebar-label font-semibold">Sunrise Ltd</span></div>
   <div className="sidebar-label px-5 pb-2 pt-7 text-xs font-semibold text-muted-foreground">{title}</div>
   <nav className="space-y-1 px-3 py-3">{menu.map(({id,label,icon:Icon,count}) => <Button key={id} variant="ghost" title={label} onClick={() => onSection(id)} className={`h-11 w-full justify-start gap-3 ${section === id ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground' : 'text-muted-foreground'}`}><Icon/><span className="sidebar-label flex-1 text-left">{label}</span>{Boolean(count) && <span className="sidebar-label text-xs">{count}</span>}</Button>)}</nav>
   <div className="sidebar-label mt-auto border-t border-border px-5 py-5"><p className="truncate text-sm font-semibold">{name}</p><p className="mt-1 truncate text-xs text-muted-foreground">{email}</p></div>
  </aside>
  <div className="min-w-0"><header className="workspace-topbar"><div className="flex min-w-0 items-center gap-3"><Button variant="ghost" size="icon" title={collapsed ? 'Déplier le menu' : 'Réduire le menu'} aria-label={collapsed ? 'Déplier le menu' : 'Réduire le menu'} onClick={() => setCollapsed(!collapsed)}>{collapsed ? <PanelLeftOpen/> : <PanelLeftClose/>}</Button><span className="text-sm text-muted-foreground">{title}</span><ChevronRight className="h-3 w-3 text-muted-foreground"/><span className="truncate text-sm font-semibold">{menu.find(i => i.id === section)?.label}</span></div><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold">{name.slice(0,1)}</div></header><main className="workspace-main">{children}</main></div>
 </section>;
}
export function WorkspaceSearch({ value, onChange, placeholder = 'Rechercher un dossier…' }: { value: string; onChange: (s: string) => void; placeholder?: string }) { return <label className="flex min-w-0 items-center gap-2 rounded-md border border-input bg-card px-3 py-2"><Search className="h-4 w-4 shrink-0 text-muted-foreground"/><input aria-label={placeholder} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="w-full min-w-0 bg-transparent text-sm outline-none"/></label>; }
