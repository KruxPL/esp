import { useState } from "react";
import "./App.css";

const ESP_IP = "http://192.168.1.120";

function App() {

  const [text,setText] = useState("");
  const [color,setColor] = useState("#ff0000");
  const [speed,setSpeed] = useState(70);
  const [brightness,setBrightness] = useState(40);

  const [mode,setMode] = useState("wifi");
  const [port,setPort] = useState(null);

  async function connectSerial(){
    const selectedPort = await navigator.serial.requestPort();
    await selectedPort.open({ baudRate:115200 });
    setPort(selectedPort);
  }

  async function sendSerial(message){

    if(!port) return;

    const writer = port.writable.getWriter();
    const encoder = new TextEncoder();

    await writer.write(encoder.encode(message + "\n"));

    writer.releaseLock();
  }

  async function send(){

    const r = parseInt(color.substr(1,2),16);
    const g = parseInt(color.substr(3,2),16);
    const b = parseInt(color.substr(5,2),16);

    if(mode === "wifi"){

      fetch(`${ESP_IP}/text?msg=${encodeURIComponent(text)}&r=${r}&g=${g}&b=${b}&speed=${speed}&brightness=${brightness}`);

    }

    if(mode === "serial"){

    await sendSerial(`TEXT:${text}`);
    await sendSerial(`COLOR:${r},${g},${b}`);
    await sendSerial(`SPEED:${speed}`);
    await sendSerial(`BRIGHT:${brightness}`);

  }

  }

  return (

    <div className="page">

      <div className="card">

        <h1>LED Matrix Controller</h1>

        <label>Tryb komunikacji</label>

        <select value={mode} onChange={(e)=>setMode(e.target.value)}>

          <option value="wifi">WiFi (HTTP)</option>
          <option value="serial">USB / Serial</option>

        </select>

        {mode === "serial" &&

          <button onClick={connectSerial}>
            Połącz z portem szeregowym
          </button>

        }

        <label>Tekst</label>

        <input
          className="textInput"
          value={text}
          onChange={(e)=>setText(e.target.value)}
          placeholder="Wpisz tekst"
        />

        <label>Kolor tekstu</label>

        <input
          type="color"
          value={color}
          onChange={(e)=>setColor(e.target.value)}
        />

        <label>Prędkość</label>

        <input
          type="range"
          min="20"
          max="150"
          value={speed}
          onChange={(e)=>setSpeed(parseInt(e.target.value))}
        />

        <div>{speed} ms</div>

        <label>Jasność</label>

        <input
          type="range"
          min="5"
          max="255"
          value={brightness}
          onChange={(e)=>setBrightness(parseInt(e.target.value))}
        />

        <div>{brightness}</div>

        <button onClick={send}>
          Wyświetl tekst
        </button>

      </div>

    </div>
  );
}

export default App;