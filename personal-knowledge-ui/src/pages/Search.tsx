
import { useState, type FormEvent } from 'react'
import { Search as SearchIcon, FileText, Sparkles, ArrowRight, Clock3, AlertCircle } from 'lucide-react'
import { semanticSearch } from '../services/api'
import type { SearchResult } from '../types'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState('')
  const [recent, setRecent] = useState<string[]>([])

  async function submit(event?: FormEvent<HTMLFormElement>, value = query) {
    event?.preventDefault()
    const clean = value.trim()
    if (!clean || loading) return

    setQuery(clean)
    setLoading(true)
    setSearched(true)
    setError('')

    try {
      const data = await semanticSearch(clean)
      setResults(data)
      setRecent((previous) => [clean, ...previous.filter((item) => item !== clean)].slice(0, 5))
    } catch (cause) {
      setResults([])
      setError(cause instanceof Error ? cause.message : 'Search failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="search-page page-stack">
      <section className="search-hero">
        <div className="search-hero-icon"><SearchIcon size={24} /></div>
        <div className="eyebrow"><span /> SEARCH BEYOND KEYWORDS</div>
        <h2>Find the idea,<br /><span>not just the word.</span></h2>
        <p>Describe what you're looking for. Semantic search finds related passages in your indexed documents.</p>

        <form className="semantic-search-form" onSubmit={(event) => void submit(event)}>
          <SearchIcon size={19} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="e.g. Explain the main steps in a Docker deployment" maxLength={1000} />
          <button type="submit" disabled={!query.trim() || loading}>{loading ? <span className="button-spinner" /> : <>Search <ArrowRight size={15} /></>}</button>
        </form>

        <div className="search-note"><Sparkles size={13} /> Results come from the backend search endpoint.</div>
      </section>

      {error && <div className="inline-notice error"><AlertCircle size={16} /><span>{error}</span></div>}

      <div className="search-results-layout">
        <section className="surface-panel search-results-panel">
          <div className="panel-heading">
            <div><h3>{searched ? 'Search results' : 'Ready to explore'}</h3><p>{searched ? `${results.length} result${results.length === 1 ? '' : 's'} returned` : 'Relevant passages from your documents will appear here.'}</p></div>
            {searched && <span className="result-count">SEMANTIC SEARCH</span>}
          </div>

          {loading ? (
            <div className="empty-state"><div className="loading-spinner" /><strong>Searching your knowledge</strong><p>Finding passages related to your question…</p></div>
          ) : results.length ? (
            <div className="search-result-list">
              {results.map((result, index) => (
                <article className="search-result" key={`${result.filename}-${index}`}>
                  <div className="search-result-top">
                    <span className="file-icon"><FileText size={18} /></span>
                    <div><strong>{result.filename || 'Source document'}</strong><small>{result.page !== undefined ? `Page ${result.page}` : 'Retrieved passage'}</small></div>
                    <span className="result-number">0{index + 1}</span>
                  </div>
                  <p>{result.content || result.text || 'This result did not include a text passage.'}</p>
                  {result.score !== undefined && <div className="relevance-line"><span>Relevance score</span><strong>{result.score.toFixed(3)}</strong></div>}
                  <button className="text-action" onClick={() => window.dispatchEvent(new CustomEvent('knowledge-navigate', { detail: 'chat' }))}>Ask a follow-up <ArrowRight size={14} /></button>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon"><SearchIcon size={24} /></div>
              <strong>{searched ? 'No results found' : 'Your next discovery starts here'}</strong>
              <p>{searched ? 'Try describing the concept differently, or check that your PDFs are uploaded and indexed.' : 'Search for a topic, question, or concept from your PDF library.'}</p>
            </div>
          )}
        </section>

        <aside className="surface-panel search-side">
          <div className="panel-heading"><div><h3>Recent searches</h3><p>From this session</p></div><Clock3 size={17} /></div>
          {recent.length ? recent.map((item) => (
            <button className="recent-search" key={item} onClick={() => { setQuery(item); void submit(undefined, item) }}>
              <SearchIcon size={14} /><span>{item}</span><ArrowRight size={14} />
            </button>
          )) : <p className="side-empty">Your recent searches will appear here.</p>}
          <div className="search-tip"><Sparkles size={17} /><strong>Search tip</strong><p>Describe the idea you want to find instead of entering only a single keyword.</p></div>
        </aside>
      </div>
    </div>
  )
}
