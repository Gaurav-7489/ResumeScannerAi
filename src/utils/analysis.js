// Bounded concurrent requests keep slow documents from blocking every result.
export async function scanResume(api, role, file, jobDescription) {
  if (file.size > 4_000_000) throw new Error("File exceeds 4 MB");
  const body = new FormData();
  body.append("role", role);
  body.append("files", file);
  if (jobDescription.trim()) body.append("job_description", jobDescription);
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch(`${api}/upload`, { method: "POST", body, signal: controller.signal });
      if (attempt === 0 && [502, 503, 504].includes(response.status)) continue;
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : `Analysis failed (HTTP ${response.status})`);
      if (!data.ranking?.length) throw new Error(data.processing?.failures?.[0]?.reason || "No readable resume text found");
      return data.ranking[0];
    } catch (error) {
      if (error.name === "AbortError") throw new Error("Analysis timed out after 25 seconds. Try again.");
      if (attempt === 0 && error instanceof TypeError) continue;
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error("Analysis service unavailable");
}

export async function scanBatch(api, role, files, jobDescription, onProgress) {
  const ranking = [];
  const failures = [];
  let next = 0;
  let completed = 0;
  const workers = Math.min(4, files.length);
  await Promise.all(Array.from({ length: workers }, async () => {
    while (next < files.length) {
      const file = files[next++];
      try {
        ranking.push(await scanResume(api, role, file, jobDescription));
      } catch (error) {
        failures.push({ filename: file.name, reason: error.message });
      } finally {
        onProgress(++completed, files.length);
      }
    }
  }));
  ranking.sort((a, b) => b.score - a.score);
  const frequencies = new Map();
  for (const candidate of ranking) {
    for (const skill of new Set(candidate.skills || [])) {
      frequencies.set(skill, (frequencies.get(skill) || 0) + 1);
    }
  }
  return {
    role, has_job_description: Boolean(jobDescription.trim()), ranking,
    processing: { requested: files.length, processed: ranking.length, failed: failures.length, failures, workers },
    analytics: {
      total_resumes: ranking.length,
      average_score: Math.round(10 * ranking.reduce((sum, item) => sum + item.score, 0) / Math.max(1, ranking.length)) / 10,
      unique_skills_found: frequencies.size,
      top_skills: [...frequencies].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([skill, count]) => ({ skill, count })),
      grade_distribution: Object.fromEntries(["A+", "A", "B+", "B", "C", "D", "F"].map(grade => [grade, ranking.filter(item => item.grade === grade).length])),
    },
  };
}
