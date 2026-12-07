const U="https://github.com/iliasskjaja/", R="https://raw.githubusercontent.com/iliasskjaja/";
const P=[
["newton-raphson-load-flow","Newton-Raphson Load Flow Studio","Interactive AC power flow tool written from scratch (Python and browser): editable network, IEEE 14 and 30 bus, Newton-Raphson, fast decoupled and Gauss-Seidel, N-1, PV curve and a step-by-step view of every iteration. Checked against pandapower.",["Python","NumPy","Load flow","pandapower","JavaScript"],"docs/figures/studio_ieee14.png"],
["smart-grid-ai-fault-classification-and-localization","Smart Grid AI: Fault Classification and Localization","Simulated 225 kV transmission-line fault classification and traveling-wave/wavelet localization.",["Python","MATLAB","C++17","Verilog","Wavelets"],"assets/three_phase_fault_oscillogram_dwt.png"],
["voice-assistant-substation","Voice Assistant for a 60/22 kV Substation","Voice-operated substation assistant (FR/EN): measurements, feeders, alarms and ANSI protections, with a web dashboard.",["Python","Voice","ANSI protections","SCADA"],"docs/figures/dashboard.png"],
["iec61850-digital-substation-and-pmu-twin","IEC 61850 Digital Substation and PMU Twin","Merging unit, GOOSE protection IED, bay PLC, SCL, synchrophasors and a web SCADA HMI.",["IEC 61850","GOOSE","PMU","SCADA"],"assets/pmu_synchrophasor_rocof_plot.png"],
["induction-motor-digital-twin-and-fault-diagnosis","Induction Motor Digital Twin and Fault Diagnosis","dq-model twin of a 3-phase induction motor with broken-rotor-bar and bearing fault diagnosis by current signature analysis.",["Python","MATLAB","dq model","MCSA","FFT"],"assets/current_spectrum_healthy_vs_faulty.png"],
["ev-fast-charger-and-v2g-microgrid-ems","EV Fast Charger and V2G Microgrid EMS","Model of a 150 kW solar-assisted CCS2 DC fast-charging station with V2G, storage, energy management and OCPP 2.0.1.",["Python","V2G","OCPP","Microgrid"],"assets/cc_cv_charging_and_v2g_profile.png"],
["industrial-motor-conveyor-drive-simulator","Industrial Motor and Conveyor Drive Simulator","VFD-fed 7.5 kW induction motor with PID speed control, thermal model and latched ANSI protections in a dark-mode SCADA/HMI.",["Python","Streamlit","VFD","PID"],null,"motor.run(380, 50)\npid.setpoint = 1450  # rpm\nprotections: 49 50/51 46/47\nstate: RUN   I = 12.4 A"],
["industrial-modbus-gateway-and-predictive-maintenance","Industrial Modbus Gateway and Predictive Maintenance","ESP32-S3 Modbus RTU/TCP and MQTT gateway for rotating-machinery monitoring, ISO 10816-3 vibration metrics, Streamlit dashboard.",["ESP32","Modbus","MQTT","Streamlit"],"assets/predictive_maintenance_trends.png"],
["fpga-svpwm-inverter-matlab-simulation","FPGA SVPWM Inverter and PMSM FOC","MATLAB/Octave models plus a synthesizable Verilog SVPWM modulator with dead-time and trip logic and a self-checking testbench.",["Verilog","MATLAB","FOC","SVPWM"],"assets/svpwm_hexagon.png"],
["plc-desalination-ro-plant-automation","PLC Control of a Reverse-Osmosis Desalination Plant","IEC 61131-3 Structured Text package for pumping and dosing, targeting CODESYS, TIA Portal and OpenPLC.",["IEC 61131-3","PLC","CODESYS","OpenPLC"],null,"PROGRAM Desal_RO\n  VAR_INPUT\n    P_feed : REAL;\n  END_VAR\n  (* IEC 61131-3 ST *)"],
["mv-substation-protection-relay-simulator","MV Substation Protection Relay Simulator","22 kV/400 V simulator: IEC 60909 short-circuit currents, IEC 60255-151 overcurrent relays, CT duty and coordination curves.",["Python","Streamlit","IEC 60909","IEC 60255"],"assets/tcc_grading.png"],
["solar-pv-and-power-factor-calculator","Solar PV and Power Factor Calculator","Capacitor-bank sizing for three-phase power factor correction and off-grid PV/battery sizing, every result printed with its formula.",["Python","Streamlit","Solar PV","Battery"],null,"PF 0.78 -> 0.95\nQc = 41.7 kVAR\nPV: 8 x 455 Wp\nbank: 24 V, 850 Ah"]];
const ART={"smart-grid-ai-fault-classification-and-localization":[["ansi21-distance-relay-cpp17","ANSI 21 relay in C++17"],["traveling-wave-fault-location","Traveling-wave location"]],"induction-motor-digital-twin-and-fault-diagnosis":[["induction-motor-digital-twin","Digital twin article"]]};
const DEMO={"newton-raphson-load-flow":"https://iliasskjaja.github.io/newton-raphson-load-flow/"};
const g=document.getElementById("grid");
P.forEach(([repo,t,d,tags,img,ph])=>{
  const a=document.createElement("div");a.className="card reveal";
  const th=img?`<div class="thumb"><img loading="lazy" src="${R}${repo}/main/${img}" alt="${t} figure"></div>`:`<div class="thumb ph">${ph}</div>`;
  const demo=DEMO[repo]?`<a class="link" href="${DEMO[repo]}">Live demo &rarr;</a>`:"";
  const arts=demo+(ART[repo]||[]).map(([s,l])=>`<a class="link" href="articles/${s}.html">Article: ${l} &rarr;</a>`).join("");
  a.innerHTML=`<a href="${U}${repo}" target="_blank" rel="noopener">${th}</a><div class="body"><h3><a href="${U}${repo}" target="_blank" rel="noopener">${t}</a></h3><p>${d}</p><div class="tags">${tags.map(x=>`<span>${x}</span>`).join("")}</div><div class="links"><a class="link" href="${U}${repo}" target="_blank" rel="noopener">View on GitHub &rarr;</a>${arts}</div></div>`;
  g.appendChild(a);
});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.1});
document.querySelectorAll(".reveal").forEach(e=>io.observe(e));
