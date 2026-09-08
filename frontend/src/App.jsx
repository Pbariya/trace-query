import { useEffect, useState, useRef } from 'react';
import './App.css';

export default function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [backendStatus, setBackendStatus] = useState("Connecting to backend...");
  
  // State to hold uploaded files fetched from backend
  const [files, setFiles] = useState([]);

  // Fetch Backend Status
  useEffect(() => {
    fetch('http://127.0.0.1:8000/')
      .then((res) => res.json())
      .then((data) => setBackendStatus(data.message))
      .catch(() => setBackendStatus("Error: Could not connect to backend"));
  }, []);

  // // Function to fetch files from backend
  // const fetchFiles = () => {
  //   fetch('http://127.0.0.1:8000/files')
  //     .then((res) => res.json())
  //     .then((data) => setFiles(data))
  //     .catch((err) => console.error("Error fetching files:", err));
  // };
  // Function to fetch files safely from backend
  const fetchFiles = () => {
    fetch('http://127.0.0.1:8000/files')
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Server status: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        // Ensure data is an array before setting state
        if (Array.isArray(data)) {
          setFiles(data);
        } else {
          console.error("Expected array from backend but got:", data);
          setFiles([]);
        }
      })
      .catch((err) => {
        console.error("Error fetching files:", err);
        setFiles([]); // Fallback to empty array on error
      });
  };

  // Fetch files when component mounts or when navigating to view-files
  useEffect(() => {
    fetchFiles();
  }, [activeSection]);

  return (
    <div className="app-viewport">
      {/* LEFT NAVIGATION PANEL */}
      <aside className="sidebar">
        <div className="sidebar-logo" onClick={() => setActiveSection('home')}>
          <img src="/logo.png" alt="Logo" className="logo-img" />
          <span className="logo-text">TRACE-QUERY</span>
        </div>

        <nav className="nav-menu">
          <button
            type="button"
            className={`nav-item ${activeSection === 'home' ? 'active' : ''}`}
            onClick={() => setActiveSection('home')}
          >
            <span className="label">Home</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeSection === 'upload' ? 'active' : ''}`}
            onClick={() => setActiveSection('upload')}
          >
            <span className="label">Upload</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeSection === 'ai-bot' ? 'active' : ''}`}
            onClick={() => setActiveSection('ai-bot')}
          >
            <span className="label">AI Bot</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeSection === 'view-files' ? 'active' : ''}`}
            onClick={() => setActiveSection('view-files')}
          >
            <span className="label">View Files</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeSection === 'company' ? 'active' : ''}`}
            onClick={() => setActiveSection('company')}
          >
            <span className="label">Company</span>
          </button>
        </nav>

        <div className="sidebar-profile">
          <div className="profile-header">
            <div className="avatar">PD</div>
            <span className="username">Patel Dewanshi</span>
          </div>
          <div className="profile-menu">
            <button
              type="button"
              className={`profile-action ${activeSection === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveSection('profile')}
            >
              Profile
            </button>
            <button
              type="button"
              className={`profile-action ${activeSection === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveSection('settings')}
            >
              Settings
            </button>
            <button
              type="button"
              className="profile-action logout"
              onClick={() => alert("Logged out!")}
            >
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* RIGHT MAIN WORKSPACE */}
      <main className="main-workspace">
        {activeSection === 'home' && <HomePage backendStatus={backendStatus} />}
        {activeSection === 'upload' && <UploadPage onUploadSuccess={fetchFiles} />}
        {activeSection === 'ai-bot' && <AIBotPage />}
        {activeSection === 'view-files' && <ViewFilesPage files={files} />}
        {activeSection === 'company' && <CompanyPage />}
        {activeSection === 'profile' && <ProfilePage />}
        {activeSection === 'settings' && <SettingsPage />}
      </main>
    </div>
  );
}

/* PAGES */

function HomePage({ backendStatus }) {
  return (
    <section className="page-view company-page">
      <h1>TRACE QUERY</h1>
      <p>Welcome to query center</p>
      <div className="card company-card">
        <h3>Backend Connection Status</h3>
        <span className="status-indicator">{backendStatus}</span>
      </div>
    </section>
  );
}

function UploadPage({ onUploadSuccess }) {
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [showWarningModal, setShowWarningModal] = useState(false);
  
  const fileInputRef = useRef(null);

  const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.html', '.csv', '.xlsx', '.txt'];

  const handleFileChange = async (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (selectedFiles.length === 0) return;

    // Check invalid file extensions
    const hasInvalidFile = selectedFiles.some((file) => {
      const ext = '.' + file.name.split('.').pop().toLowerCase();
      return !ALLOWED_EXTENSIONS.includes(ext);
    });

    if (hasInvalidFile) {
      setShowWarningModal(true);
      event.target.value = '';
      setUploadMessage('');
      return;
    }

    const formData = new FormData();
    selectedFiles.forEach((file) => formData.append('files', file));

    setUploading(true);
    setUploadMessage('Uploading files...');

    try {
      const response = await fetch('http://127.0.0.1:8000/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setUploadMessage(`Success: ${data.message}`);
        // Fetch files immediately after successful upload
        if (onUploadSuccess) onUploadSuccess();
      } else {
        console.error("Upload error response:", data);
        setUploadMessage(`Upload failed: ${data.detail || 'Server error'}`);
      }
    } catch (error) {
      console.error('Upload Error:', error);
      setUploadMessage('Error uploading files. Make sure backend is running.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  return (
    <section className="page-view company-page">
      <h1>Document Upload</h1>
      <p>Select local files to upload into the system.</p>

      <div className="card upload-dropzone company-card">
        <p>Choose files from your local system</p>
        
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: 'none' }}
          multiple
          accept=".pdf,.docx,.html,.csv,.xlsx,.txt"
        />

        <button
          type="button"
          className="action-btn"
          onClick={() => fileInputRef.current && fileInputRef.current.click()}
          disabled={uploading}
        >
          {uploading ? 'Uploading...' : 'Choose Files'}
        </button>

        {uploadMessage && <p className="upload-status">{uploadMessage}</p>}

        <p className="upload-instructions">Supported formats: .pdf, .docx, .html, .csv, .xlsx, .txt</p>
      </div>

      {showWarningModal && (
        <div className="modal-backdrop">
          <div className="system-dialog-card">
            <div className="dialog-header">
              <span className="dialog-icon">⚠️</span>
              <span className="dialog-app-name">Trace Query - Invalid File Format</span>
            </div>
            
            <div className="dialog-body">
              <p className="dialog-message">
                Please choose files from <strong>.pdf, .docx, .html, .csv, .xlsx, .txt</strong> format only.
              </p>
            </div>

            <div className="dialog-footer">
              <button
                type="button"
                className="dialog-btn primary"
                onClick={() => setShowWarningModal(false)}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function AIBotPage({ onSaveQuery }) {
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Ask your query?' }
  ]);
  const [inputText, setInputText] = useState('');
  const [pendingQuery, setPendingQuery] = useState(null);
  const textareaRef = useRef(null);

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    const userQuery = inputText.trim();

    setMessages((prev) => [
      ...prev,
      { sender: 'user', text: userQuery },
      { sender: 'bot', text: `Response for: "${userQuery}"` }
    ]);

    setInputText('');
    setPendingQuery(userQuery);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleSaveChoice = (shouldSave) => {
    if (shouldSave && pendingQuery && onSaveQuery) {
      onSaveQuery(pendingQuery);
    }
    setPendingQuery(null);
  };

  return (
    <section className="page-view ai-bot-page company-page">
      <h1>AI Workspace</h1>
      <p>Interact to trace your query</p>

      <div className="card chat-box">
        <div className="chat-log">
          {messages.map((msg, idx) => (
            <div key={idx} className={`chat-msg ${msg.sender}`}>
              <div className="msg-bubble">{msg.text}</div>
            </div>
          ))}

          {pendingQuery && (
            <div className="system-save-dialog">
              <p className="dialog-title">Do you want to save this query?</p>
              <div className="dialog-actions">
                <button
                  type="button"
                  className="dialog-btn primary"
                  onClick={() => handleSaveChoice(true)}
                >
                  Save
                </button>
                <button
                  type="button"
                  className="dialog-btn secondary"
                  onClick={() => handleSaveChoice(false)}
                >
                  Don't Save
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="chat-input-wrapper">
          <button type="button" className="input-option-btn" title="Add Attachment / Options">
            +
          </button>

          <textarea
            ref={textareaRef}
            className="chat-textarea" 
            placeholder="Ask here..."
            rows="1"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            onInput={(e) => {
              e.target.style.height = 'auto';
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
            }}
          />

          <button 
            type="button" 
            className="send-btn" 
            title="Send message"
            onClick={handleSendMessage}
          >
            ➔
          </button>
        </div>
      </div>
    </section>
  );
}

// function ViewFilesPage({ files = [] }) {
//   return (
//     <section className="page-view view-files-page company-page">
//       <h1>File Library</h1>
//       <p>Manage uploaded files and view your last saved queries.</p>

//       <div className="card table-card">
//         <table className="files-table">
//           <thead>
//             <tr>
//               <th>Name</th>
//               <th>Date Uploaded</th>
//               <th>Asked Query</th>
//             </tr>
//           </thead>
//           <tbody>
//             {files.length === 0 ? (
//               <tr>
//                 <td colSpan="3" style={{ textAlign: 'center', color: '#94a3b8' }}>
//                   No uploaded files found. Go to the Upload tab to add files.
//                 </td>
//               </tr>
//             ) : (
//               files.map((file) => (
//                 <tr key={file.id}>
//                   <td className="file-name-cell">
//                     <span className="file-name-text">{file.name}</span>
//                   </td>
//                   <td className="file-date-cell">{file.date}</td>
//                   <td className="file-query-cell">
//                     {file.lastQuery && file.lastQuery !== "No query saved yet" ? (
//                       <span className="query-text">{file.lastQuery}</span>
//                     ) : (
//                       <span className="no-query-text">No saved query</span>
//                     )}
//                   </td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>
//     </section>
//   );
// }

function ViewFilesPage({ files = [] }) {
  // Ensure fileList is always an array
  const safeFiles = Array.isArray(files) ? files : [];

  return (
    <section className="page-view view-files-page company-page">
      <h1>File Library</h1>
      <p className="company-subtitle">Manage uploaded files and view your last saved queries.</p>

      <div className="card table-card">
        <table className="files-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Date Uploaded</th>
              <th>Asked Query</th>
            </tr>
          </thead>
          <tbody>
            {safeFiles.length === 0 ? (
              <tr>
                <td colSpan="3" style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>
                  No uploaded files found. Go to the Upload tab to add files.
                </td>
              </tr>
            ) : (
              safeFiles.map((file, index) => (
                <tr key={file.id || index}>
                  <td className="file-name-cell">
                    <span className="file-name-text">{file.name}</span>
                  </td>
                  <td className="file-date-cell">{file.date}</td>
                  <td className="file-query-cell">
                    {file.lastQuery && file.lastQuery !== "No query saved yet" ? (
                      <span className="query-text">{file.lastQuery}</span>
                    ) : (
                      <span className="no-query-text">No saved query</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function CompanyPage() {
  return (
    <section className="page-view company-page">
      <h1>About Company</h1>
      <p className="company-subtitle">Trace your query smoothly</p>
      <div className="card company-card">
        <h3>Trace Query Systems</h3>
        <p>Enterprise AI Document Intelligence Engine</p>
      </div>
    </section>
  );
}

function ProfilePage() {
  return (
    <section className="page-view company-page">
      <h1>User Profile</h1>
      <div className="card company-card">
        <h3>Patel Dewanshi</h3>
        <p>Email: patel.dewanshi@example.com</p>
        <p>Role: Lead Administrator</p>
      </div>
    </section>
  );
}

function SettingsPage() {
  return (
    <section className="page-view company-page">
      <h1>Application Settings</h1>
      <div className="card company-card">
        <label>
          <input type="checkbox" /> Dark Mode Placeholder
        </label>
      </div>
    </section>
  );
}