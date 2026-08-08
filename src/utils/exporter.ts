import { GeneratedContent } from '../types';

export function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
  } else {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      textArea.remove();
      return Promise.resolve(true);
    } catch (error) {
      textArea.remove();
      return Promise.resolve(false);
    }
  }
}

export function exportToCapCutCsv(content: GeneratedContent) {
  const headers = ["InPoint", "OutPoint", "Text", "Actor", "VisualNote"];
  const rows = content.script.scenes.map((scene) => {
    // Parse time like "00:00 - 00:03" or calculate default timestamps
    const timeParts = scene.time.split('-').map(s => s.trim());
    const inPoint = timeParts[0] || "00:00";
    const outPoint = timeParts[1] || "00:03";
    
    // Clean strings for CSV
    const cleanNarration = `"${scene.narration.replace(/"/g, '""')}"`;
    const cleanText = `"${scene.onScreenText.replace(/"/g, '""')}"`;
    const cleanNote = `"${scene.cameraAngle.replace(/"/g, '""')}"`;

    return [inPoint, outPoint, cleanNarration, cleanText, cleanNote].join(",");
  });

  const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement("a");
  link.setAttribute("href", url);
  const fileName = `CapCut_자막_${content.topic.replace(/[^a-zA-Z0-9가-힣]/g, '_')}_${content.duration}초.csv`;
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportLibraryToJson(contents: GeneratedContent[]) {
  const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
    JSON.stringify(contents, null, 2)
  )}`;
  const link = document.createElement("a");
  link.setAttribute("href", jsonString);
  link.setAttribute("download", `AI_Studio_Shorts_Library_${new Date().toISOString().slice(0,10)}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function generateFullTextSummary(item: GeneratedContent): string {
  let text = `=====================================\n`;
  text += `🎬 [숏폼 대본] ${item.topic}\n`;
  text += `플랫폼: ${item.platform} | 길이: ${item.duration}초 | 톤앤매너: ${item.tone}\n`;
  text += `=====================================\n\n`;

  text += `[1. 초반 3초 후킹 멘트]\n${item.script.hook}\n(${item.script.hookDescription})\n\n`;

  text += `[2. 장면별 대본 및 연출]\n`;
  item.script.scenes.forEach((scene, index) => {
    text += `장면 ${index + 1} (${scene.time})\n`;
    text += `· 카메라/연출: ${scene.cameraAngle}\n`;
    text += `· 나레이션: ${scene.narration}\n`;
    text += `· 자막 텍스트: ${scene.onScreenText}\n`;
    text += `· 비주얼 큐: ${scene.visualCue}\n\n`;
  });

  text += `[3. 행동 유도 멘트 (CTA)]\n${item.script.cta}\n\n`;

  text += `[4. 추천 해시태그]\n${item.script.hashtags.join(' ')}\n\n`;

  text += `=====================================\n`;
  text += `🎨 [Google Flow & Omni 비주얼 프롬프트]\n`;
  text += `=====================================\n`;
  item.flowOmniPrompts.googleFlowPrompts.forEach((p) => {
    text += `${p.tag} (${p.label}):\n${p.prompt}\n\n`;
  });

  text += `=====================================\n`;
  text += `🎵 [Suno AI 오디오 프롬프트]\n`;
  text += `=====================================\n`;
  text += `BGM 키워드: ${item.audioPrompts.bgmStyleKeywords} (BPM: ${item.audioPrompts.bpm})\n`;
  text += `Suno Prompt: ${item.audioPrompts.sunoPrompt}\n`;

  return text;
}
