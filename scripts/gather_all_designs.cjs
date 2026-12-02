const fs = require('fs');
const path = require('path');

async function gatherAllDesigns() {
  const desktop = path.join(process.env.USERPROFILE || 'C:\\Users\\pc', 'Desktop');
  const masterDir = path.join(desktop, 'TODOS_LOS_DISENOS_FUTURA');

  if (!fs.existsSync(masterDir)) {
    fs.mkdirSync(masterDir, { recursive: true });
  }

  // 1. Copiar Piloto Llano Market
  const llanoDir = path.join(masterDir, '01_Piloto_Distribuidora_Llano_Market');
  const sourceLlano = path.join(desktop, 'Muestra_Llano_Market');
  if (fs.existsSync(sourceLlano)) {
    copyFolderSync(sourceLlano, llanoDir);
    console.log('✅ Copiado Llano Market a:', llanoDir);
  }

  // 2. Copiar Muestra Cerrajería
  const cerrajeriaDir = path.join(masterDir, '02_Muestra_Cerrajeria_Los_3_Jose');
  const sourceCerrajeria = path.join(desktop, 'Muestra_Ideogram_v4');
  if (fs.existsSync(sourceCerrajeria)) {
    copyFolderSync(sourceCerrajeria, cerrajeriaDir);
    console.log('✅ Copiado Cerrajería a:', cerrajeriaDir);
  }

  // 3. Descargar todas las imágenes generadas durante el Protocolo de Calibración
  const protocolDir = path.join(masterDir, '03_Protocolo_Pruebas_220_Generaciones');
  if (!fs.existsSync(protocolDir)) {
    fs.mkdirSync(protocolDir, { recursive: true });
  }

  const rawLogPath = path.join(__dirname, 'results', 'raw_log.jsonl');
  if (fs.existsSync(rawLogPath)) {
    const lines = fs.readFileSync(rawLogPath, 'utf-8').split('\n').filter(Boolean);
    console.log(`📥 Descargando ${lines.length} imágenes del protocolo de pruebas a ${protocolDir}...`);
    
    let downloaded = 0;
    for (const line of lines) {
      try {
        const item = JSON.parse(line);
        if (item.imageUrl && item.imageUrl.startsWith('http')) {
          const filename = `${item.niche}_Variante_${item.variant}_rep${item.rep}.png`;
          const filePath = path.join(protocolDir, filename);
          
          if (!fs.existsSync(filePath)) {
            const res = await fetch(item.imageUrl);
            if (res.ok) {
              const buffer = Buffer.from(await res.arrayBuffer());
              fs.writeFileSync(filePath, buffer);
              downloaded++;
              process.stdout.write(`\r✅ Guardadas: ${downloaded} imágenes...`);
            }
          }
        }
      } catch (err) {
        // Skip failed items
      }
    }
    console.log(`\n🎉 Total de imágenes del protocolo descargadas: ${downloaded}`);
  }

  console.log(`\n======================================================`);
  console.log(`  TODOS LOS DISEÑOS CONSOLIDADOS CON ÉXITO`);
  console.log(`  Carpeta Maestra: ${masterDir}`);
  console.log(`======================================================\n`);
}

function copyFolderSync(from, to) {
  if (!fs.existsSync(to)) fs.mkdirSync(to, { recursive: true });
  fs.readdirSync(from).forEach(element => {
    const stat = fs.lstatSync(path.join(from, element));
    if (stat.isFile()) {
      fs.copyFileSync(path.join(from, element), path.join(to, element));
    } else if (stat.isDirectory()) {
      copyFolderSync(path.join(from, element), path.join(to, element));
    }
  });
}

gatherAllDesigns().catch(console.error);
