"use client";
import { useEffect, useMemo, useState } from "react";
import { Search, ChevronDown, ChevronRight, SlidersHorizontal, Check, KeyRound } from "lucide-react";
import { models } from "@/lib/models";
const tabs = ["All", "Trending", "My Access", "Flagship", "Subagent", "Coding", "Decision", "Image", "Audio", "3D & Video", "RAG & OCR"];
export function ModelCatalog() {
 const [query, setQuery] = useState(""); const [tab, setTab] = useState("All");
 const [readyOnly, setReadyOnly] = useState(false); const [zdr, setZdr] = useState(false);
 const [collapsed, setCollapsed] = useState<string[]>([]); const [loading, setLoading] = useState(true);
 useEffect(() => { const timer = window.setTimeout(() => setLoading(false), 550); return () => window.clearTimeout(timer); }, []);
 const filtered = useMemo(() => models.map(group => ({...group, models: group.models.filter(m => {
   const match = (m.name + " " + group.provider).toLowerCase().includes(query.toLowerCase());
   const category = tab === "All" || (tab === "My Access" ? m.access : m.category === tab);
   return match && category && (!readyOnly || m.access);
 })})).filter(g => g.models.length), [query, tab, readyOnly]);
 return <div className="catalog-wrap">
  <div className="catalog-search-row"><label className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search models, labs, or providers..."/><kbd>⌘ K</kbd></label><a className="button button-dark" href="/keys">Get Free Key <span>→</span></a></div>
  <div className="filter-row"><div className="filter-tabs">{tabs.map(t=><button key={t} onClick={()=>setTab(t)} className={tab===t?"filter-tab active":"filter-tab"}>{t}</button>)}</div>
   <div className="filter-options"><button className={readyOnly?"filter-chip selected":"filter-chip"} onClick={()=>setReadyOnly(!readyOnly)}>{readyOnly&&<Check size={12}/>}Ready now</button><button className={zdr?"filter-chip selected":"filter-chip"} onClick={()=>setZdr(!zdr)}>{zdr&&<Check size={12}/>}ZDR</button><button className="filter-chip">Access <ChevronDown size={13}/></button><button className="filter-chip mobile-filter"><SlidersHorizontal size={14}/> Filters</button></div>
  </div>
  <div className="table-head"><span>MODEL / PROVIDER</span><div><span>POOLS</span><span>CONTEXT</span><span>SPEED</span><span></span></div></div>
  {loading ? <div className="skeleton-list" aria-label="Loading models">{Array.from({length:5},(_,i)=><div className="skeleton-group" key={i}><i className="skeleton-line skeleton-provider"/>{Array.from({length:2},(_,j)=><div className="skeleton-row" key={j}><i className="skeleton-block"/><i className="skeleton-line"/><i className="skeleton-line short"/></div>)}</div>)}</div> : <div className="provider-list">{filtered.map(group=><section className="provider-group" key={group.provider}>
   <button className="provider-heading" onClick={()=>setCollapsed(s=>s.includes(group.provider)?s.filter(x=>x!==group.provider):[...s,group.provider])}><span className="provider-name">{collapsed.includes(group.provider)?<ChevronRight size={15}/>:<ChevronDown size={15}/>}<b>{group.provider}</b><small>{group.models.length}</small></span><span className="provider-status"><i/> {group.models.filter(m=>m.access).length} ready</span></button>
   {!collapsed.includes(group.provider)&&group.models.map(model=><div className="model-row" key={model.name}><div className="model-title"><span className="model-glyph">{group.provider.slice(0,1)}</span><div><strong>{model.name}</strong>{model.badge&&<span className="model-badge">{model.badge}</span>}</div></div><div className="model-metrics"><span>{model.pools} pools</span><span>{model.context}</span><span>{model.speed}</span><a className="get-key" href="/keys"><KeyRound size={13}/> Get key</a></div></div>)}
  </section>)}</div>}
  {!loading&&filtered.length===0&&<div className="empty-state">No models match your search. Try another provider or category.</div>}
  <p className="catalog-note">Model availability and performance are illustrative catalogue data in this starter build.</p>
 </div>;
}