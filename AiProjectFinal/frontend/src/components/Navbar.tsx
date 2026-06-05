import { Link, useLocation } from 'react-router-dom';
import { Image, Upload, Zap, List, FileText as FileIcon } from 'lucide-react';

const Navbar = () => {
    const location = useLocation();

    const isActive = (path: string) => location.pathname === path;

    return (
        <nav className="navbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Link to="/upload-both" className={`nav-link ${isActive('/upload-both') ? 'active' : ''}`}>
                    <Image className="gradient-text" size={32} />
                </Link>
                <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>  <span
                    className="gradient-text"
                    style={{ fontSize: '1.5rem', cursor: 'pointer' }}
                // onClick={() => window.location.reload()}
                >
                    ImgFlow
                </span>
                </Link>

            </div>
            <div className="nav-links">
                <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <List size={20} /> All Uploads
                    </div>
                </Link>
                {/* <Link to="/upload-both" className={`nav-link ${isActive('/upload-both') ? 'active' : ''}`}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Upload size={20} /> Upload Both
                    </div>
                </Link> */}
                <Link to="/upload-one" className={`nav-link ${isActive('/upload-one') ? 'active' : ''}`}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Zap size={20} /> Image Restoration
                    </div>
                </Link>
                <Link to="/predict" className={`nav-link ${isActive('/predict') ? 'active' : ''}`}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <Upload size={20} /> AI Predictor
                    </div>
                </Link>
                <Link to="/pdf-recognition" className={`nav-link ${isActive('/pdf-recognition') ? 'active' : ''}`}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <FileIcon size={20} /> PDF Recognizer
                    </div>
                </Link>
            </div>
        </nav>
    );
};

export default Navbar;
