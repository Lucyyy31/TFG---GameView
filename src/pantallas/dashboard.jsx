import "../styles/dashboard.css";
import Header from "../componentes/header";
import Sidebar from "../componentes/sidebar";
import { CardButton } from "../componentes/card";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();
  return (
    <div className="dashboard-root">
      <div className="layout">
        <main className="main">
          {/* CARDS */}
          <section className="cards">
            <CardButton
              title="Biblioteca de vídeos"
              onClick={() => navigate("/bibliotecaVideos")}
            />
            <CardButton
              title="Visualizar jugadas"
              onClick={() => navigate("/reproductorJugadas")}
            />
            <div className="card">Vídeos: 24</div>
            <div className="card">Ejercicios: 12</div>
            <div className="card">Análisis: 48</div>
            <div className="card">Tiempo: 15h</div>
          </section>

          {/* TITLE */}
          <div className="section-title">
            <div>
              <h1>Análisis táctico</h1>
              <p>Revisa el rendimiento del equipo...</p>
            </div>
          </div>

          {/* GRID */}
          <div className="grid">
            {/* LEFT */}
            <div className="pitch">
              <div className="pitch-header">Editor de jugadas</div>

              <div className="pitch-field">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuB3m4zK3N3kwzB9P2xpKdzBuxYfsH10WLKDIQ92f3dQfCaYIjCjAFcTmZbHa351XWBKO8eOeQp5qoFBuQhu16TWW5zM1_04Inzxo9MQ6cwcC95N6rDdTV0LSuhnxb3hjA3A-UUNLZ4dgc_cvoJ9JxPL5Vn6dQv0xrWjdIdDWgHRaA47ObaQ_Bzt1UTHLaurbJHE7Z_FH-NILUV7EMdnpK17e5xxw4ex2RhjHbjNpY-cFKDYwdXSTXLlECFfSzN9wAR__D5JaiOf-I-a"
                  alt="pitch"
                />

                <div className="overlay-circle" />
                <div className="overlay-tag">PRESIÓN ALTA</div>
              </div>
            </div>

            {/* RIGHT */}
            <div className="sidebar-right">
              <h2>Ejercicios recientes</h2>

              <div className="exercise">
                <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuBZ-WaGm41xexPODhZkYK9rMamxDWiDt0Z5peKG65lsco8tWPC404j6Aep4BOt9roevx-vV1f7VWZqseUWG_8cqgqiYbbqtGtiJGCeNZ1JWs-1pIjzyA2y5YY9pWLpv35DXe3fZqP9zSLsveYlXF16Zs2bn_D1od54ZI5LA1-4E7HHVhltM0zf1qkawno2NW1mMFSukv6F036S6MPhy4MDJWP-Bh1mSTvg0YLCEZaHENMd221SWBy39k_RHgPAmhzxYueWixB4CIpnK" />
                <div>
                  <h3>Transición 4v4+2</h3>
                  <p>Foco en velocidad...</p>
                </div>
              </div>

              <div className="exercise">
                <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuA-LYKGUe4HXX8-Nhx-KI-HvDVapZIaZQPzpfmI2_0tbOSmYZ_f3iKJ_2nZJ3XBQK5x8zHIKNadyoSP5dHC9jHkvyVBg1yfudqDSO7pMx4NIRZAJPhVk-KyjnxuM4ONKhp1UGgc8K2qCcZZkQM04Xiv4y7q9WmnrDzXV5eg_q_04nuRPzN11Gg77W_4lkgEC0KVROOk1D7lPudORnceTlZznk_MUKTfudtpBqqdcLdK1mfoGLmGO8mh8MHKdH79GR_Hsn06JyEVhwGA" />
                <div>
                  <h3>Salida de balón 3-2</h3>
                  <p>Patrones de pase...</p>
                </div>
              </div>

              <div className="exercise">
                <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuCGgJDFRhnpb4mn5cjfeWxPULlMZkPgY-rjm-Xc8qKyo-hRqnGOwBJd-QzwJ0XO7yIYi6LfFa370GCrxJ05mVTaQ882U0x8n3cwTE7JzUJb5VMLLfeOVPOvnphsl1VB3n7JhqIz-Ksg597yAQylU8l45LXD0V1K9-svRHAe2nLHkSgtJTkcuQ6W4aCgaOnRcYr1e_v3dMhsYUelDx1BMa6N0m_D_Rc9NYwxrHFVtqKLioD3Yrq4Hjwmk4hfBTrMqRvdFPLAspIWDDlG" />
                <div>
                  <h3>Finalización 1v1</h3>
                  <p>Duelos individuales...</p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
