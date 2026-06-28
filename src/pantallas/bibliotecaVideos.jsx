import "../styles/bibliotecaVideos.css";
import { useNavigate } from "react-router-dom";

export default function VideosLibrary() {
  const navigate = useNavigate();

  return (
    <div className="videos-page">
      <main className="videos-main tactical-dot-pattern">
        {/* HEADER SECTION */}
        <section className="videos-header">
          <div>
            <h2 className="videos-title">Biblioteca de Vídeos</h2>
            <p className="videos-subtitle">
              Gestiona y analiza tus grabaciones de partidos y sesiones de
              entrenamiento con herramientas tácticas avanzadas.
            </p>
          </div>

          <button
            className="upload-btn"
            onClick={() => navigate("/subirVideo")}
          >
            <span className="material-symbols-outlined">upload</span>
            Subir nuevo vídeo
          </button>
        </section>

        {/* SEARCH + FILTER */}
        <section className="search-bar">
          <div className="search-input-wrapper">
            <span className="material-symbols-outlined search-icon">
              search
            </span>
            <input
              type="text"
              placeholder="Buscar por nombre de partido, equipo o fecha..."
              className="search-input"
            />
          </div>

          <div className="filters">
            <select className="select-filter">
              <option>Más recientes</option>
              <option>Más antiguos</option>
              <option>Mayor duración</option>
            </select>

            <button className="filter-btn">
              <span className="material-symbols-outlined">filter_list</span>
            </button>
          </div>
        </section>

        {/* GRID */}
        <section className="videos-grid">
          {/* CARD 1 */}
          <div className="video-card">
            <div className="video-thumb">
              <div className="overlay" />
              <div
                className="thumb-img"
                style={{
                  backgroundImage:
                    "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAejvri97eMzNauNfb6ffMoo0FXedrCCzJhwsuXv_nwBz_AnQoWHRgwZTJ60X-gaEtvaZlI9Xbtm5JfgzlinM2oHHDJ5ymy0wXsgn_5hvypxoSGR0qi3u1Jw2NU5K7EjcNMHFvn9OtzZwS6ZIudo0iSFx4td4C4pnWResyTRS9iVyqJrG4yNZy_GIQsoJ8I3rN9S2p0_HmomFF8u28iu_5h-oaJ4GuRoPAHIFvoOeXrAi4Rd-9ILbU43A')",
                }}
              />
              <div className="play-center">
                <span className="material-symbols-outlined play-icon">
                  play_arrow
                </span>
              </div>
              <span className="duration">94:20</span>
            </div>

            <div className="card-body">
              <div className="card-top">
                <h3>Final Champions - Real Madrid vs Liverpool</h3>
                <span className="material-symbols-outlined">more_vert</span>
              </div>

              <div className="card-meta">
                <span className="material-symbols-outlined">
                  calendar_today
                </span>
                <span>15 Mayo, 2024</span>
                <span>•</span>
                <span className="material-symbols-outlined">storage</span>
                <span>4.2 GB</span>
              </div>

              <div className="card-footer">
                <span className="status analyzed">
                  <span className="dot" />
                  Analizado
                </span>

                <button className="tactics-btn">
                  Ver Táctica
                  <span className="material-symbols-outlined">
                    chevron_right
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* CARD 2 */}
          <div className="video-card">
            <div className="video-thumb processing">
              <div className="processing-overlay">
                <div className="spinner" />
                <span>IA Procesando Jugadas</span>
              </div>

              <div
                className="thumb-img grayscale"
                style={{
                  backgroundImage:
                    "url('https://lh3.googleusercontent.com/aida-public/AB6AXuAQicxVX42ixvSLOJ9skin2S9uIKwFHon37BmdwsiEA0sGYZwRdqYvnfuNhxRdi0K3_QayxNMaFFXNDQsOBeIpchGI5rkQ-hTxrm7iGwn-9CdQ3dCd2ueJDTDplslbC3Y48HPnWt7OPGFffPVvNDUqI9CXmMvjCDCj_OczWbXItBzHKGRN6JAL1hPvIbpoBXQoN-q-fukqU1qtqsCgj8oaf-rqTzRhkfhvz2JVtSL2A9fymZL4Pllp1PA')",
                }}
              />
            </div>

            <div className="card-body">
              <div className="card-top">
                <h3>Entrenamiento Táctico - Presión Alta</h3>
                <span className="material-symbols-outlined">more_vert</span>
              </div>

              <div className="card-meta">
                <span className="material-symbols-outlined">
                  calendar_today
                </span>
                <span>Hoy, 09:30</span>
                <span>•</span>
                <span className="material-symbols-outlined">timer</span>
                <span>15:00</span>
              </div>

              <div className="progress-row">
                <span className="status processing">
                  <span className="dot" />
                  Procesando
                </span>
                <div className="progress-bar">
                  <div className="progress" style={{ width: "65%" }} />
                </div>
              </div>
            </div>
          </div>

          {/* CARD 3 */}
          <div className="video-card">
            <div className="video-thumb">
              <div className="overlay" />
              <div
                className="thumb-img"
                style={{
                  backgroundImage:
                    "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCA6vAcpXfIY-uCQbKMOYHIk1gwvy1dxnPSZmBkrmy2GtVxBOSauyRWZRzwE3d-W_aiAxwUxqiAM-9RY70QeA9O_PWN0rW0OXnn-nKv300lNxH9CyDMNkxTUtl3rI2iCi9FLMFHxn_FsubdAW78JaA8iSmpQWtkzGA9n2X2_X0vt2hEJGtKdSjLVsAymZ-dzHlo-Zr8oMsmNhz-SYi_arCsf2iS9eVJ7ribr1iYdwmRlCBfpw9O-NgS3g')",
                }}
              />
              <div className="play-center">
                <span className="material-symbols-outlined play-icon">
                  play_arrow
                </span>
              </div>
              <span className="duration">45:00</span>
            </div>

            <div className="card-body">
              <div className="card-top">
                <h3>Derbi Local - Primera Parte</h3>
                <span className="material-symbols-outlined">more_vert</span>
              </div>

              <div className="card-meta">
                <span className="material-symbols-outlined">
                  calendar_today
                </span>
                <span>12 Mayo, 2024</span>
                <span>•</span>
                <span className="material-symbols-outlined">storage</span>
                <span>2.8 GB</span>
              </div>

              <div className="card-footer">
                <span className="status analyzed">
                  <span className="dot" />
                  Analizado
                </span>

                <button className="tactics-btn">
                  Ver Táctica
                  <span className="material-symbols-outlined">
                    chevron_right
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* CARD 4 */}
          <div className="video-card">
            <div className="video-thumb">
              <div className="overlay" />
              <div
                className="thumb-img"
                style={{
                  backgroundImage:
                    "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDTst9gcSS8XABbGWuCOxowmgB2kAZkd_xZ3z64gH5I21EUp6rQLrAMuExQY6d10p-hlu9qa5SCeSvtvK4ONU70KOjuCY0f1gcQg9Kcp829yL1pXN39pAb7h0VTvqt7UoRrztUxZ8ItlUNEPR2g_vIDCpD556tDnSjlGIzNJJUqo7JEti_uBxO3xxi-WtUCHhlTMFfK82Nck_sSVhMo_B5AhUOhr0phUKEvalkWKJfPPFgl7kbu3RA8pg')",
                }}
              />
              <div className="play-center">
                <span className="material-symbols-outlined play-icon">
                  play_arrow
                </span>
              </div>
              <span className="duration">08:15</span>
            </div>

            <div className="card-body">
              <div className="card-top">
                <h3>Análisis Balón Parado - Córners</h3>
                <span className="material-symbols-outlined">more_vert</span>
              </div>

              <div className="card-meta">
                <span className="material-symbols-outlined">
                  calendar_today
                </span>
                <span>10 Mayo, 2024</span>
                <span>•</span>
                <span className="material-symbols-outlined">storage</span>
                <span>850 MB</span>
              </div>

              <div className="card-footer">
                <span className="status analyzed">
                  <span className="dot" />
                  Analizado
                </span>

                <button className="tactics-btn">
                  Ver Táctica
                  <span className="material-symbols-outlined">
                    chevron_right
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
