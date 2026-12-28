/* Edit this list to add or remove smaller projects. */
{
  const G = 'https://github.com/Akash-9070/';
  const items = [
    ['Animal Aid', 'Spots injured street dogs on CCTV and alerts a nearby NGO. My team collected and labelled about 2,300 images, because no dataset existed.', 2024, 'Animal-Aid-System'],
    ['Vox AI', 'Practise a speech in the browser and get feedback on pace and clarity. Built with React, Flask and Whisper.', 2025, 'Vox-AI'],
    ['Stream', 'Matches a student’s interests with professors at five IITs and helps write the first email.', 2025, 'STREAM'],
    ['Glass Business Toolkit', 'Reads measurements from a photo, prices the glass and prints the bill, for a small glass shop.', 2025, 'GlassBusinessToolkit'],
    ['ImgGen', 'A training pipeline for fine-tuning Stable Diffusion on your own pictures.', 2025, 'ImgGen'],
    ['KANScan', 'An experiment in finding tumours in CT scans with Kolmogorov-Arnold networks.', 2024, 'KANScan'],
    ['MedAI', 'A chatbot that answers health questions from a medical text you give it.', 2024, 'MedAI-Chatbot'],
    ['Turbo3D', 'The jet engine from the top of this page, as CAD files you can open.', 2024, 'Turbo3D']
  ];
  const list = document.getElementById('list');
  for (const [name, what, year, repo] of items) {
    const li = document.createElement('li'), a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('span'), t = document.createElement('time');
    a.href = G + repo; b.textContent = name; s.textContent = what; t.textContent = year; a.append(b, s, t); li.append(a); list.append(li);
  }
}
