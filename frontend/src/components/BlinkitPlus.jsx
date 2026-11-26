import { useNavigate } from 'react-router-dom';

export default function BlinkitPlus() {
  const navigate = useNavigate();
  return (
    <section className="blinkit-plus">
      <div className="plus-content">
        <div className="plus-icon">👑</div>
        <div className="plus-text">
          <h3 className="plus-title">Skey Store Plus</h3>
          <p className="plus-desc">توصيل مجاني وعروض حصرية</p>
        </div>
        <button className="plus-btn" onClick={() => navigate('/plus')}>
          <span>انضم الآن</span>
          <span>→</span>
        </button>
      </div>
      <div className="plus-card">
        <span className="plus-card-text">Plus</span>
        <span className="plus-card-crown">👑</span>
      </div>
    </section>
  );
}
