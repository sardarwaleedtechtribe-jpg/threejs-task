import Navbar from "./Navbar/Navbar.jsx";
import BrandHeading from "./hero/BrandHeading.jsx";

const TextComponent = () => {
// In TextComponent.jsx
return (
  <div style={{ 
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative'
  }}>
    <BrandHeading />
    <div style={{ marginTop: 'auto' }}>
      <Navbar />
    </div>
  </div>
);
};

export default TextComponent;
