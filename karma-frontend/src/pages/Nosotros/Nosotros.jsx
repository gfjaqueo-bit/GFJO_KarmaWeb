import {
  RiHeartLine, RiEyeLine, RiTeamLine, RiParentLine,
  RiLeafLine, RiMindMap, RiEmotionLine, RiMapPinLine,
  RiTimeLine, RiPhoneLine
} from 'react-icons/ri'
import HeroSection from '../../components/HeroSection/HeroSection'
import '../../styles/nosotros.scss'

const PILARES = [
  { icon: RiTeamLine,    titulo: 'Terapia Familiar',            desc: 'Fortalecemos los vínculos y la comunicación dentro del núcleo familiar.' },
  { icon: RiHeartLine,   titulo: 'Terapia de Pareja',           desc: 'Acompañamos a las parejas en la resolución de conflictos y la reconexión.' },
  { icon: RiParentLine,  titulo: 'Adopción',                    desc: 'Guía profesional en cada etapa del proceso de adopción.' },
  { icon: RiLeafLine,    titulo: 'Crianza Consciente',          desc: 'Herramientas para una parentalidad basada en el respeto y el amor.' },
  { icon: RiMindMap,     titulo: 'Ruptura de Ciclos',           desc: 'Identificamos y transformamos patrones repetitivos que limitan el bienestar.' },
  { icon: RiEmotionLine, titulo: 'Bienestar Emocional',         desc: 'Acompañamiento integral para el desarrollo personal y emocional.' }
]

export default function Nosotros() {
  return (
    <main className="page-content">
      <HeroSection
        titulo="Quiénes Somos"
        subtitulo="Conoce la historia y los valores que guían nuestra práctica terapéutica"
      />

      {/* Historia */}
      <section className="nosotros-historia section">
        <div className="container">
          <div className="nosotros-historia__grid">
            <div>
              <h2 className="section-title">Nuestra <span>Historia</span></h2>
              <p>
                Karma nació en 2018 a partir de la visión compartida de un grupo de psicólogos y
                terapeutas que creían profundamente en el poder de las relaciones humanas. En un mundo
                cada vez más apresurado y desconectado, quisimos crear un espacio donde las familias
                y parejas pudieran encontrar calma, comprensión y herramientas reales de cambio.
              </p>
              <p>
                A lo largo de los años, hemos acompañado a cientos de familias en Santiago y sus
                alrededores, consolidándonos como un referente en terapia sistémica y acompañamiento
                emocional. Nuestra metodología integra enfoques humanistas, cognitivo-conductuales y
                narrativos, siempre adaptados a las necesidades únicas de cada persona.
              </p>
              <p>
                Creemos que el cambio es posible cuando existe un espacio seguro, una escucha genuina
                y una guía profesional comprometida. Eso es Karma: un refugio para quienes buscan
                reconectarse con lo que más importa.
              </p>
            </div>
            <div className="nosotros-historia__imagen">
              <div style={{
                background: 'linear-gradient(135deg, #A8C5A0, #6B8F71)',
                height: 400,
                borderRadius: 16,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: '1.5rem'
              }}>
                Karma — Desde 2018
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Misión y Visión */}
      <section className="nosotros-mv section-alt">
        <div className="container">
          <div className="text-center" style={{ marginBottom: 40 }}>
            <h2 className="section-title">Misión <span>&amp; Visión</span></h2>
          </div>
          <div className="nosotros-mv__grid">
            <div className="nosotros-mv__card">
              <div className="icon"><RiHeartLine /></div>
              <h3>Misión</h3>
              <p>
                Brindar un espacio terapéutico seguro, cálido y profesional donde familias, parejas
                e individuos puedan explorar sus emociones, resolver conflictos y alcanzar un mayor
                bienestar. Nos comprometemos con la calidad, la ética y la empatía en cada proceso.
              </p>
            </div>
            <div className="nosotros-mv__card">
              <div className="icon"><RiEyeLine /></div>
              <h3>Visión</h3>
              <p>
                Ser el centro de salud mental de referencia en Santiago, reconocido por la excelencia
                de sus profesionales, la calidez de su atención y el impacto positivo en el bienestar
                de las familias y comunidades que acompañamos.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pilares */}
      <section className="nosotros-pilares section">
        <div className="container">
          <div className="nosotros-pilares__header">
            <h2 className="section-title">Nuestros <span>Pilares</span></h2>
            <p className="section-subtitle">
              Áreas de especialización que guían nuestra práctica profesional
            </p>
          </div>
          <div className="nosotros-pilares__grid">
            {PILARES.map((p, i) => (
              <div key={i} className="nosotros-pilares__item">
                <div className="icon"><p.icon /></div>
                <h4>{p.titulo}</h4>
                <p>{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ubicación */}
      <section className="nosotros-ubicacion section-alt">
        <div className="container">
          <div className="nosotros-ubicacion__grid">
            <div className="nosotros-ubicacion__info">
              <h3 className="section-title">Encuéntranos</h3>
              <div className="info-item">
                <RiMapPinLine className="icon" />
                <span>Av. Providencia 1234, Oficina 502, Providencia, Santiago, Chile</span>
              </div>
              <div className="info-item">
                <RiTimeLine className="icon" />
                <span>Lunes a Viernes: 9:00 — 19:00 hrs<br />Sábado: 9:00 — 13:00 hrs</span>
              </div>
              <div className="info-item">
                <RiPhoneLine className="icon" />
                <span>+56 2 2345 6789</span>
              </div>
            </div>
            <div className="nosotros-ubicacion__map">
              <div style={{ color: '#7A6E68', textAlign: 'center' }}>
                <RiMapPinLine style={{ fontSize: '3rem', marginBottom: 16, color: '#6B8F71' }} />
                <p>Av. Providencia 1234</p>
                <p>Providencia, Santiago</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
