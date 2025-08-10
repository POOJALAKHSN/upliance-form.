import { Routes, Route, Link } from "react-router-dom";
import Create from "./pages/create";
import MyForms from "./pages/myforms";
import Preview from "./pages/preview";

export default function App() {
  return (
    <div>
      <nav style={{ margin: "20px" }}>
        <Link to="/create" style={{ marginRight: "10px" }}>Create</Link>
        <Link to="/myforms" style={{ marginRight: "10px" }}>My Forms</Link>
      </nav>
      <Routes>
        <Route path="/create" element={<Create />} />
        <Route path="/create/:id" element={<Create />} />
        <Route path="/myforms" element={<MyForms />} />
        <Route path="/preview/:id" element={<Preview />} />
      </Routes>
    </div>
  );
}
