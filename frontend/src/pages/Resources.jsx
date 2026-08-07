import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ResourceCard } from '../components/ResourceCard';
import { ResourcePreviewModal } from '../components/ResourcePreviewModal';
import { Search, Filter, Layers, FileText, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';

import { API_BASE } from '../config';

export const Resources = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [subjectId, setSubjectId] = useState(searchParams.get('subject_id') || '');
  const [departmentId, setDepartmentId] = useState(searchParams.get('department_id') || '');
  const [semester, setSemester] = useState(searchParams.get('semester') || '');
  const [fileType, setFileType] = useState(searchParams.get('file_type') || 'all');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(1);

  const [resources, setResources] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [previewResource, setPreviewResource] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/taxonomy/departments`)
      .then(res => res.json())
      .then(data => setDepartments(data.departments || []))
      .catch(err => console.error(err));

    fetch(`${API_BASE}/taxonomy/subjects`)
      .then(res => res.json())
      .then(data => setSubjects(data.subjects || []))
      .catch(err => console.error(err));
  }, []);

  const fetchResources = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query) params.set('q', query);
      if (subjectId) params.set('subject_id', subjectId);
      if (departmentId) params.set('department_id', departmentId);
      if (semester) params.set('semester', semester);
      if (fileType && fileType !== 'all') params.set('file_type', fileType);
      if (sort) params.set('sort', sort);
      params.set('page', page);

      const res = await fetch(`${API_BASE}/resources?${params.toString()}`, { credentials: 'include' });
      const data = await res.json();
      if (res.ok) {
        setResources(data.resources || []);
        setTotalPages(data.pages || 1);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [query, subjectId, departmentId, semester, fileType, sort, page]);

  const handleDownload = (resource) => {
    window.location.href = `${API_BASE}/resources/${resource.id}/download`;
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchResources();
  };

  return (
    <div className="page-container container">
      
      {/* Header & Title */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }}>Browse Study Resources</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Search lecture notes, previous exam papers, lab manuals, and ebooks submitted by verified students.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <form onSubmit={handleSearchSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
            
            {/* Search Input */}
            <div style={{ gridColumn: 'span 2' }}>
              <label className="form-label">Search Query</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  placeholder="Search title, tags, or author..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: '2.4rem' }}
                />
                <Search size={18} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>

            {/* Department Filter */}
            <div>
              <label className="form-label">Department</label>
              <select className="form-select" value={departmentId} onChange={(e) => { setDepartmentId(e.target.value); setPage(1); }}>
                <option value="">All Departments</option>
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>

            {/* Semester Filter */}
            <div>
              <label className="form-label">Semester</label>
              <select className="form-select" value={semester} onChange={(e) => { setSemester(e.target.value); setPage(1); }}>
                <option value="">All Semesters</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>

            {/* File Type Filter */}
            <div>
              <label className="form-label">File Type</label>
              <select className="form-select" value={fileType} onChange={(e) => { setFileType(e.target.value); setPage(1); }}>
                <option value="all">All Formats</option>
                <option value="PDF">PDF Documents</option>
                <option value="DOCX">Word (.docx)</option>
                <option value="PPT">PowerPoint (.ppt)</option>
                <option value="ZIP">ZIP Archives</option>
                <option value="Image">Images</option>
              </select>
            </div>

            {/* Sort Order */}
            <div>
              <label className="form-label">Sort By</label>
              <select className="form-select" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
                <option value="newest">Newest Uploads</option>
                <option value="oldest">Oldest First</option>
                <option value="downloads">Most Downloaded</option>
                <option value="rating">Highest Rated</option>
                <option value="likes">Most Liked</option>
              </select>
            </div>

          </div>
        </form>
      </div>

      {/* Resource Cards Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
          Loading resources catalog...
        </div>
      ) : resources.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center' }}>
          <FileText size={48} className="text-muted" style={{ marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No resources match your search criteria.</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Try adjusting your filters or search keywords.</p>
        </div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
            {resources.map(res => (
              <ResourceCard 
                key={res.id} 
                resource={res} 
                onPreview={(r) => setPreviewResource(r)}
                onDownload={handleDownload}
              />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2rem' }}>
              <button 
                disabled={page === 1}
                onClick={() => setPage(prev => Math.max(1, prev - 1))}
                className="btn btn-outline"
                style={{ opacity: page === 1 ? 0.5 : 1 }}
              >
                <ChevronLeft size={16} /> Previous
              </button>
              
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Page {page} of {totalPages}
              </span>

              <button 
                disabled={page === totalPages}
                onClick={() => setPage(prev => Math.min(totalPages, prev + 1))}
                className="btn btn-outline"
                style={{ opacity: page === totalPages ? 0.5 : 1 }}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}

      {/* Preview Modal */}
      {previewResource && (
        <ResourcePreviewModal 
          resource={previewResource}
          onClose={() => setPreviewResource(null)}
          onDownload={handleDownload}
        />
      )}

    </div>
  );
};
