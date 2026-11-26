import { useState, useEffect } from 'react';

export default function AIPadSection() {
  const [activeSlide, setActiveSlide] = useState(0);
  
  const slides = [
    {
      title: 'توقعات الطلبات',
      desc: 'الذكاء الاصطناعي يتنبأ باحتياجاتك قبل أن تطلبها',
      icon: '📊',
      color: '#f97316'
    },
    {
      title: 'التوصيات الذكية',
      desc: 'اقتراحات منتجات مخصصة بناءً على تفضيلاتك',
      icon: '✨',
      color: '#fbbf24'
    },
    {
      title: 'تحليل الاتجاهات',
      desc: 'اكتشف المنتجات الأكثر شيوعاً في منطقتك',
      icon: '🔥',
      color: '#f97316'
    },
    {
      title: 'تحسين الأسعار',
      desc: 'أفضل الأسعار مع الذكاء الاصطناعي المتقدم',
      icon: '💰',
      color: '#fbbf24'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide(prev => (prev + 1) % slides.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="ai-pad-section">
      <div className="ai-pad-content">
        <div className="ai-pad-text">
          <div className="ai-badge">
            <span>🤖</span>
            <span>مدعوم بالذكاء الاصطناعي</span>
          </div>
          <h2 className="ai-pad-title">
            تجربة تسوق
            <span className="highlight"> ذكية</span>
          </h2>
          <p className="ai-pad-description">
            Skey Store يستخدم أحدث تقنيات الذكاء الاصطناعي لتقديم تجربة تسوق 
            شخصية وذكية. من التوصيات المخصصة إلى التوقعات الدقيقة.
          </p>
          <div className="ai-features">
            {slides.map((slide, idx) => (
              <div 
                key={idx}
                className={`ai-feature ${idx === activeSlide ? 'active' : ''}`}
                onClick={() => setActiveSlide(idx)}
              >
                <span className="ai-feature-icon">{slide.icon}</span>
                <span className="ai-feature-text">{slide.title}</span>
              </div>
            ))}
          </div>
        </div>
        
        <div className="ai-pad-device">
          <div className="ipad-frame">
            <div className="ipad-screen">
              <div className="ipad-notch"></div>
              <div className="ipad-content">
                <div className="ai-screen-header">
                  <span className="ai-screen-icon">🤖</span>
                  <span>Skey Store AI</span>
                </div>
                <div className="ai-screen-body">
                  {slides.map((slide, idx) => (
                    <div 
                      key={idx}
                      className={`ai-slide ${idx === activeSlide ? 'active' : ''}`}
                      style={{ '--slide-color': slide.color }}
                    >
                      <div className="ai-slide-icon">{slide.icon}</div>
                      <h3>{slide.title}</h3>
                      <p>{slide.desc}</p>
                      <div className="ai-slide-chart">
                        <div className="chart-bar" style={{height: '60%'}}></div>
                        <div className="chart-bar" style={{height: '85%'}}></div>
                        <div className="chart-bar" style={{height: '45%'}}></div>
                        <div className="chart-bar" style={{height: '90%'}}></div>
                        <div className="chart-bar" style={{height: '70%'}}></div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="ai-screen-dots">
                  {slides.map((_, idx) => (
                    <div 
                      key={idx}
                      className={`ai-dot ${idx === activeSlide ? 'active' : ''}`}
                      onClick={() => setActiveSlide(idx)}
                    ></div>
                  ))}
                </div>
              </div>
            </div>
            <div className="ipad-glow"></div>
          </div>
        </div>
      </div>
    </section>
  );
}
