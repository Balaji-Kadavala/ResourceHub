import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Upload, FileText, CheckCircle, AlertCircle, Layers, Tag, Eye } from 'lucide-react';

import { API_BASE } from '../config';

export const UploadResource = () => {
  const { user, addToast } = useAuth();
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [semester, setSemester] = useState(user?.semester || 1);
  const [academicYear, setAcademicYear] = useState('2025-2026');
  const [tags, setTags] = useState('');
  const [visibility, setVisibility] = useState('public');
  
  const [departments, setDepartments] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    fetch(`${API_BASE}/taxonomy/departments`)
      .then(res => res.json())
      .then(data => setDepartments(data.departments || []))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (departmentId) {
      fetch(`${API_BASE}/taxonomy/subjects?department_id=${departmentId}`)
        .then(res => res.json())
        .then(data => setSubjects(data.subjects || []))
        .catch(err => console.error(err));
    }
  }, [departmentId]);

  const handleFileDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selected = e.dataTransfer.files[0];
      setFile(selected);
      if (!title) {
        setTitle(selected.name.replace(/\.[^/.]+$/, "").replace(/_/g, " "));
      }
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      if (!title) {
        setTitle(selected.name.replace(/\.[^/.]+$/, "").replace(/_/g, " "));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      addToast('Please select a file to upload.', 'warning');
      return;
    }
    if (!title.trim()) {
      addToast('Title is required.', 'warning');
      return;
    }

    setUploading(true);
    setProgress(25);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('department_id', departmentId);
      formData.append('subject_id', subjectId);
      formData.append('semester', semester);
      formData.append('academic_year', academicYear);
      formData.append('tags', tags);
      formData.append('visibility', visibility);

      setTimeout(() => setProgress(65), 300);

      const res = await fetch(`${API_BASE}/resources`, {
        method: 'POST',
        credentials: 'include',
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      setProgress(100);
      addToast('Resource uploaded successfully!', 'success');
      setTimeout(() => {
        navigate('/dashboard');
      }, 500);

    } catch (err) {
      addToast(err.message, 'error');
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="page-container container" style={{ maxWidth: '800px' }}>
      
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }}>Upload Study Resource</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Share your notes, question papers, or lab manuals with university students. Earn +15 reputation points per upload!
        </p>
      </div>

      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        
        <form onSubmit={handleSubmit}>
          
          {/* Drag & Drop File Zone */}
          <div 
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleFileDrop}
            style={{
              border: '2px dashed var(--border-color)',
              borderRadius: 'var(--radius-lg)',
              padding: '2.5rem 1.5rem',
              textAlign: 'center',
              background: 'var(--bg-primary)',
              cursor: 'pointer',
              marginBottom: '2rem',
              transition: 'var(--transition-fast)'
            }}
            onClick={() => document.getElementById('file-upload-input').click()}
          >
            <input 
              id="file-upload-input"
              type="file" 
              style={{ display: 'none' }}
              onChange={handleFileSelect}
              accept=".pdf,.docx,.doc,.ppt,.pptx,.zip,.rar,.png,.jpg,.jpeg,.mp4"
            />
            
            {file ? (
              <div>
                <CheckCircle size={44} className="text-success" style={{ marginBottom: '0.75rem' }} />
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{file.name}</h4>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  {(file.size / (1024 * 1024)).toFixed(2)} MB • File Ready for Upload
                </span>
              </div>
            ) : (
              <div>
                <Upload size={44} className="text-primary" style={{ marginBottom: '0.75rem' }} />
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                  Drag & Drop your file here or <span className="gradient-text">Browse</span>
                </h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Supports PDF, DOCX, PPT, ZIP, Images, and Videos up to 50MB
                </p>
              </div>
            )}
          </div>

          {/* Form Fields */}
          <div className="form-group">
            <label className="form-label">Resource Title *</label>
            <input 
              type="text" 
              required 
              placeholder="e.g. Data Structures Complete Mid-Sem Handwritten Notes"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-input" 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description / Summary</label>
            <textarea 
              rows={3} 
              placeholder="Briefly describe what this note covers (topics, chapters, assignment solutions)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="form-textarea" 
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Department / Branch</label>
              <select className="form-select" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
                <option value="">Select Department...</option>
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Subject</label>
              <select className="form-select" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                <option value="">Select Subject...</option>
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Semester</label>
              <select className="form-select" value={semester} onChange={(e) => setSemester(Number(e.target.value))}>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Academic Year</label>
              <input 
                type="text" 
                placeholder="2025-2026"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="form-input" 
              />
            </div>

            <div className="form-group">
              <label className="form-label">Visibility</label>
              <select className="form-select" value={visibility} onChange={(e) => setVisibility(e.target.value)}>
                <option value="public">Public (Everyone)</option>
                <option value="private">Private (Only Me)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Tags (comma separated)</label>
            <input 
              type="text" 
              placeholder="exam, notes, cheatsheet, lab"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="form-input" 
            />
          </div>

          {uploading && (
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem', fontWeight: 600 }}>
                <span>Uploading Resource...</span>
                <span>{progress}%</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${progress}%`, height: '100%', background: 'var(--gradient-main)', transition: 'width 0.3s ease' }} />
              </div>
            </div>
          )}

          <button type="submit" disabled={uploading} className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
            <Upload size={18} /> {uploading ? 'Processing Upload...' : 'Publish Study Resource'}
          </button>
        </form>

      </div>
    </div>
  );
};
