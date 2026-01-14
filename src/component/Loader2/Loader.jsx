import "./Loader.css";

export default function Loader({ fadeOut }) {
  return (
      <div className={`loader-container ${fadeOut ? 'fade-out' : ''}`}>
          <div className="loader">
        <span className="loader-text">loading</span>
          <span className="load"></span>
      </div>
    </div>
  );
}
