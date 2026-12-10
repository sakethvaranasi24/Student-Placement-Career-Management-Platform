require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Application = require('../models/Application');
const Opportunity = require('../models/Opportunity');
const Skill = require('../models/Skill');
const Interview = require('../models/Interview');
const PreparationTask = require('../models/PreparationTask');
const logger = require('../config/logger');

const seedDemo = async () => {
  const email = process.env.DEMO_STUDENT_EMAIL;
  const password = process.env.DEMO_STUDENT_PASSWORD;
  if (!email || !password) {
    throw new Error('DEMO_STUDENT_EMAIL and DEMO_STUDENT_PASSWORD must be set before seeding demo data.');
  }

  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'careertrack' });

  try {
    await Application.collection.dropIndex('userId_1_opportunityId_1');
  } catch (err) {
    if (err.codeName !== 'IndexNotFound') throw err;
  }

  const normalizedEmail = email.toLowerCase();

  let student = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!student) {
    student = await User.create({
      fullName: 'Priya Sharma',
      email: normalizedEmail,
      password,
      role: 'student',
      phone: '+91 98765 43210',
      collegeName: 'RV College of Engineering',
      degree: 'B.Tech',
      department: 'Computer Science',
      graduationYear: 2026,
      cgpa: 8.7,
      githubUrl: 'https://github.com/priyasharma',
      linkedinUrl: 'https://linkedin.com/in/priyasharma',
      portfolioUrl: 'https://priyasharma.dev',
    });
  }

  await Promise.all([
    Application.deleteMany({ userId: student._id }),
    Skill.deleteMany({ userId: student._id }),
    Interview.deleteMany({ userId: student._id }),
    PreparationTask.deleteMany({ userId: student._id }),
  ]);

  await Application.insertMany([
    { userId: student._id, companyName: 'Microsoft', jobTitle: 'Software Engineer', jobDescription: 'Build scalable cloud services and developer experiences.', location: 'Bengaluru', salary: '18 LPA', employmentType: 'Job', requiredSkills: ['C++', 'Data Structures', 'Azure'], applicationDate: new Date('2026-11-20'), status: 'Interview', notes: 'Technical round scheduled after the online assessment.' },
    { userId: student._id, companyName: 'Amazon', jobTitle: 'SDE Intern', jobDescription: 'Internship on distributed systems and customer-facing services.', location: 'Hyderabad', salary: '80K/month', employmentType: 'Internship', requiredSkills: ['Java', 'DSA', 'AWS'], applicationDate: new Date('2026-11-18'), status: 'Shortlisted', notes: 'Resume shortlisted; prepare system design basics.' },
    { userId: student._id, companyName: 'TCS', jobTitle: 'Digital Engineering Graduate', jobDescription: 'Engineering role across cloud, AI and enterprise applications.', location: 'Pune', salary: '7 LPA', employmentType: 'Job', requiredSkills: ['Java', 'SQL', 'Communication'], applicationDate: new Date('2026-11-12'), status: 'Selected', notes: 'Offer received. Complete joining documentation.' },
    { userId: student._id, companyName: 'Infosys', jobTitle: 'Systems Engineer', jobDescription: 'Enterprise application development and support.', location: 'Mysuru', salary: '6 LPA', employmentType: 'Job', requiredSkills: ['Python', 'SQL', 'Linux'], applicationDate: new Date('2026-11-08'), status: 'Assessment', notes: 'Complete the coding assessment before Friday.' },
    { userId: student._id, companyName: 'Zoho', jobTitle: 'Member Technical Staff', jobDescription: 'Build and maintain SaaS products used by global customers.', location: 'Chennai', salary: '9 LPA', employmentType: 'Job', requiredSkills: ['Java', 'JavaScript', 'Databases'], applicationDate: new Date('2026-10-29'), status: 'Rejected', notes: 'Review interview feedback and reapply next cycle.' },
  ]);

  await Skill.insertMany([
    { userId: student._id, skillName: 'JavaScript', category: 'Programming Languages', proficiency: 'Advanced', learningStatus: 'Completed' },
    { userId: student._id, skillName: 'React', category: 'Web Development', proficiency: 'Advanced', learningStatus: 'Learning' },
    { userId: student._id, skillName: 'Data Structures', category: 'DSA', proficiency: 'Advanced', learningStatus: 'Learning' },
    { userId: student._id, skillName: 'MongoDB', category: 'Database Management', proficiency: 'Intermediate', learningStatus: 'Completed' },
    { userId: student._id, skillName: 'Docker', category: 'Cloud Computing', proficiency: 'Intermediate', learningStatus: 'Learning' },
  ]);

  const future = (days, hour = 14) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    date.setHours(hour, 30, 0, 0);
    return date;
  };
  await Interview.insertMany([
    { userId: student._id, companyName: 'Microsoft', jobTitle: 'Software Engineer', interviewRound: 'Technical Round', interviewDate: future(3), interviewTime: '14:30', interviewMode: 'Online', meetingLink: 'https://meet.microsoft.com/careertrack-demo', status: 'Scheduled', notes: 'Data structures, OS and C++ fundamentals.' },
    { userId: student._id, companyName: 'Amazon', jobTitle: 'SDE Intern', interviewRound: 'Round 1', interviewDate: future(7), interviewTime: '10:00', interviewMode: 'Online', meetingLink: 'https://meet.google.com/careertrack-demo', status: 'Scheduled', notes: 'Two DSA problems and project discussion.' },
    { userId: student._id, companyName: 'TCS', jobTitle: 'Digital Engineering Graduate', interviewRound: 'HR Round', interviewDate: future(-12), interviewTime: '11:30', interviewMode: 'Online', status: 'Completed', notes: 'Completed successfully.' },
  ]);

  await PreparationTask.insertMany([
    { userId: student._id, companyName: 'Microsoft', title: 'Complete Dynamic Programming revision', category: 'DSA', description: 'Solve 12 DP patterns and revise memoization.', completed: true, dueDate: future(-2) },
    { userId: student._id, companyName: 'Amazon', title: 'Practice graph algorithms', category: 'Technical', description: 'BFS, DFS, shortest path and minimum spanning trees.', completed: false, dueDate: future(5) },
    { userId: student._id, title: 'Aptitude mock test', category: 'Aptitude', description: 'Take a timed quantitative and logical reasoning test.', completed: false, dueDate: future(2) },
    { userId: student._id, title: 'Prepare STAR interview examples', category: 'HR', description: 'Write examples for teamwork, conflict and leadership.', completed: true, dueDate: future(-5) },
  ]);

  const admin = await User.findOne({ role: 'admin' }).sort({ createdAt: 1 });
  if (admin) {
    const opportunities = [
      ['Microsoft', 'Software Engineer I', 'Build cloud-native services and developer tools.', ['C++', 'Data Structures', 'Azure'], 'CGPA 7.0 or higher', 'Bengaluru', '18 LPA', 'Job'],
      ['Amazon', 'SDE Intern', 'Work on scalable systems and customer-facing products.', ['Java', 'DSA', 'AWS'], '2026 batch', 'Hyderabad', '80K/month', 'Internship'],
      ['Accenture', 'Advanced Application Engineer', 'Develop modern enterprise applications.', ['JavaScript', 'React', 'SQL'], 'CGPA 6.5 or higher', 'Pune', '6.5 LPA', 'Job'],
      ['Flipkart', 'Frontend Intern', 'Create fast, accessible commerce experiences.', ['React', 'JavaScript', 'CSS'], '2026/2027 batch', 'Bengaluru', '50K/month', 'Internship'],
      ['Deloitte', 'Technology Analyst', 'Consult on digital transformation projects.', ['SQL', 'Python', 'Communication'], 'CGPA 7.0 or higher', 'Chennai', '7 LPA', 'Job'],
      ['CareerTrack Hackathon', 'AI for Social Good', 'Build an AI solution that improves access to education or healthcare.', ['Python', 'AI', 'React'], 'Open to college students', 'Online', 'Cash prizes', 'Hackathon'],
    ];
    for (const [companyName, jobTitle, description, requiredSkills, eligibility, location, salary, employmentType] of opportunities) {
      await Opportunity.findOneAndUpdate(
        { companyName, jobTitle },
        {
          companyName,
          jobTitle,
          description,
          requiredSkills,
          eligibility,
          location,
          salary,
          employmentType,
          applicationDeadline: future(30),
          isPublished: true,
          createdBy: admin._id,
          timeline: [
            { title: 'Applications Open', date: future(-3), description: 'Students can submit applications and resumes.' },
            { title: 'Shortlisting', date: future(10), description: 'Applications are reviewed by the placement team.' },
            { title: 'Interviews', date: future(18), description: 'Eligible candidates receive interview invitations.' },
          ],
        },
        { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
      );
    }
  }

  logger.info(`Demo student ready: ${normalizedEmail}`);
  await mongoose.connection.close();
};

seedDemo().catch((err) => {
  logger.error(`Demo seeding failed: ${err.message}`);
  process.exit(1);
});
