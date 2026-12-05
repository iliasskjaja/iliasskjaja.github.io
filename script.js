const U="https://github.com/iliasskjaja/", R="https://raw.githubusercontent.com/iliasskjaja/";
const P=[
["smart-grid-ai-fault-classification-and-localization","Smart Grid AI: Fault Classification and Localization","Simulated 225 kV transmission-line fault classification and traveling-wave/wavelet localization.",["Python","MATLAB","C++17","Verilog","Wavelets"],"assets/three_phase_fault_oscillogram_dwt.png"],
["iec61850-digital-substation-and-pmu-twin","IEC 61850 Digital Substation and PMU Twin","Merging unit, GOOSE protection IED, bay PLC, SCL, synchrophasors and a web SCADA HMI.",["IEC 61850","GOOSE","PMU","SCADA"],"assets/pmu_synchrophasor_rocof_plot.png"],
["induction-motor-digital-twin-and-fault-diagnosis","Induction Motor Digital Twin and Fault Diagnosis","dq-model twin of a 3-phase induction motor with broken-rotor-bar and bearing fault diagnosis by current signature analysis.",["Python","MATLAB","dq model","MCSA","FFT"],"assets/current_spectrum_healthy_vs_faulty.png"],
["ev-fast-charger-and-v2g-microgrid-ems","EV Fast Charger and V2G Microgrid EMS","Model of a 150 kW solar-assisted CCS2 DC fast-charging station with V2G, storage, energy management and OCPP 2.0.1.",["Python","V2G","OCPP","Microgrid"],"assets/cc_cv_charging_and_v2g_profile.png"],
["industrial-modbus-gateway-and-predictive-maintenance","Industrial Modbus Gateway and Predictive Maintenance","ESP32-S3 Modbus RTU/TCP and MQTT gateway for rotating-machinery monitoring, ISO 10816-3 vibration metrics, Streamlit dashboard.",["ESP32","Modbus","MQTT","Streamlit"],"assets/predictive_maintenance_trends.png"],
["fpga-svpwm-inverter-matlab-simulation","FPGA SVPWM Inverter and PMSM FOC","MATLAB/Octave models plus a synthesizable Verilog SVPWM modulator with dead-time and trip logic and a self-checking testbench.",["Verilog","MATLAB","FOC","SVPWM"],"assets/svpwm_hexagon.png"],
["plc-desalination-ro-plant-automation","PLC Control of a Reverse-Osmosis Desalination Plant","IEC 61131-3 Structured Text package for pumping and dosing, targeting CODESYS, TIA Portal and OpenPLC.",["IEC 61131-3","PLC","CODESYS","OpenPLC"],null],
["mv-substation-protection-relay-simulator","MV Substation Protection Relay Simulator","22 kV/400 V simulator: IEC 60909 short-circuit currents, IEC 60255-151 overcurrent relays, CT duty and coordination curves.",["Python","Streamlit","IEC 60909","IEC 60255"],"assets/tcc_grading.png"]];
const g=document.getElementById("grid");
P.forEach(([repo,t,d,tags,img])=>{
  const a=document.createElement("a");a.className="card reveal";a.href=U+repo;a.target="_blank";a.rel="noopener";
  const th=img?`<div class="thumb"><img loading="lazy" src="${R}${repo}/main/${img}" alt="${t} figure"></div>`:`<div class="thumb ph">PROGRAM Desal_RO\n  VAR_INPUT\n    P_feed : REAL;\n  END_VAR\n  (* IEC 61131-3 ST *)</div>`;
  a.innerHTML=`${th}<div class="body"><h3>${t}</h3><p>${d}</p><div class="tags">${tags.map(x=>`<span>${x}</span>`).join("")}</div><span class="link">View on GitHub &rarr;</span></div>`;
  g.appendChild(a);
});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.1});
document.querySelectorAll(".reveal").forEach(e=>io.observe(e));
