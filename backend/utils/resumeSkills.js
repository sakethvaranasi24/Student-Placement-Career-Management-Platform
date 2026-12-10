const { PDFParse } = require('pdf-parse');

const KNOWN_SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'Node.js', 'Express', 'MongoDB', 'SQL',
  'Python', 'Java', 'C++', 'C', 'C#', 'DSA', 'Data Structures', 'Algorithms',
  'AWS', 'Azure', 'Docker', 'Kubernetes', 'Git', 'Linux', 'HTML', 'CSS',
  'Machine Learning', 'Artificial Intelligence', 'TensorFlow', 'PyTorch',
];

exports.matchResumeSkills = async (buffer, requiredSkills = []) => {
  const parser = new PDFParse({ data: buffer });
  let text;
  try {
    const parsed = await parser.getText();
    text = (parsed.text || '').toLowerCase();
  } finally {
    await parser.destroy();
  }
  const extractedSkills = KNOWN_SKILLS.filter((skill) => text.includes(skill.toLowerCase()));
  const matchedSkills = requiredSkills.filter((skill) => text.includes(skill.toLowerCase()));
  const missingSkills = requiredSkills.filter((skill) => !text.includes(skill.toLowerCase()));
  return {
    extractedSkills,
    matchedSkills,
    missingSkills,
    skillMatchScore: requiredSkills.length
      ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
      : 0,
  };
};
