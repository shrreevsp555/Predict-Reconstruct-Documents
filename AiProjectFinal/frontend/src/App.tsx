import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import UploadBoth from './pages/UploadBoth';
import UploadOneGetTwo from './pages/UploadOneGetTwo';
import ImagePredictor from './components/ImagePredictor';
import PDFRecognition from './pages/PDFRecognition';

function App() {
  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/upload-both" element={<UploadBoth />} />
          <Route path="/upload-one" element={<UploadOneGetTwo />} />
          <Route path="/predict" element={<ImagePredictor />} />
          <Route path="/pdf-recognition" element={<PDFRecognition />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
