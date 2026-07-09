import { QuizQuestion } from '../types';

export const ANTIBIOTICS = [
  { name: 'อะม็อกซีซิลลิน (Amoxicillin)', color: '#3b82f6', speed: 1 }, // Blue
  { name: 'ไดคล็อกซาซิลลิน (Dicloxacillin)', color: '#2563eb', speed: 1.2 }, // Darker Blue
  { name: 'ร็อกซิโทรมัยซิน (Roxithromycin)', color: '#60a5fa', speed: 1.5, zigzag: true }, // Light blue
  { name: 'นอร์ฟล็อกซาซิน (Norfloxacin)', color: '#1d4ed8', speed: 2 }, // Deep blue
];

export const NON_ANTIBIOTICS = [
  { name: 'พาราเซตามอล (Paracetamol)', color: '#f59e0b' }, // Amber
  { name: 'คลอเฟนิรามีน (Chlorpheniramine)', color: '#fbbf24' }, // Yellow
  { name: 'โอเซลทามิเวียร์ (Oseltamivir)', color: '#d97706' }, // Dark orange
  { name: 'ไอบูโพรเฟน (Ibuprofen)', color: '#fb923c' }, // Orange
  { name: 'ยาผงถ่าน (Activated Charcoal)', color: '#374151' }, // Gray
];

export const THREATS = {
  VIRUS: { name: 'ไวรัสหวัด (Cold Virus)', color: '#22c55e', hp: 1, speed: 2 }, // Green
  SUPERBUG: { name: 'แบคทีเรียดื้อยา (Superbug)', color: '#a855f7', hp: 3, speed: 1 }, // Purple
  STEROID: { name: 'ซองยาผีบอก (Steroid Mix)', color: '#ef4444', hp: 1, speed: 1.5 }, // Red
};

export const QUIZZES: QuizQuestion[] = [
  {
    question: 'เจ็บคอ น้ำมูกไหล ไอ จากไข้หวัด ควรทานยาปฏิชีวนะ (ยาฆ่าเชื้อ) หรือไม่?',
    options: [
      'A) ควรทานทันทีเพื่อป้องกันไว้ก่อน',
      'B) ไม่ควรทาน เพราะหวัดเกิดจากไวรัส ยาปฏิชีวนะฆ่าแบคทีเรีย',
      'C) ทานพาราเซตามอลควบคู่กับยาปฏิชีวนะเสมอ',
      'D) ทานตามที่เพื่อนแนะนำ'
    ],
    correctIndex: 1
  },
  {
    question: 'ข้อใดคือชื่อของ "ยาปฏิชีวนะ" ที่ใช้ฆ่าเชื้อแบคทีเรีย?',
    options: [
      'A) พาราเซตามอล',
      'B) อะม็อกซีซิลลิน',
      'C) คลอเฟนิรามีน',
      'D) ไอบูโพรเฟน'
    ],
    correctIndex: 1
  },
  {
    question: 'หากรับประทานยาปฏิชีวนะไม่ครบตามที่แพทย์สั่ง จะเกิดผลเสียอย่างไรมากที่สุด?',
    options: [
      'A) ทำให้ดื้อยา (Superbug)',
      'B) ทำให้ปวดหัว',
      'C) ทำให้เป็นไข้หวัดใหญ่',
      'D) ทำให้แพ้ยา'
    ],
    correctIndex: 0
  },
  {
    question: 'ไวรัสและแบคทีเรียแตกต่างกันอย่างไรในแง่ของการใช้ยา?',
    options: [
      'A) ยาปฏิชีวนะฆ่าได้ทั้งไวรัสและแบคทีเรีย',
      'B) ยาปฏิชีวนะฆ่าได้เฉพาะแบคทีเรีย',
      'C) ยาปฏิชีวนะฆ่าได้เฉพาะไวรัส',
      'D) ไม่มีความแตกต่าง'
    ],
    correctIndex: 1
  },
  {
    question: 'ยาใดต่อไปนี้ "ไม่ใช่" ยาปฏิชีวนะ?',
    options: [
      'A) ไดคล็อกซาซิลลิน',
      'B) อะม็อกซีซิลลิน',
      'C) พาราเซตามอล',
      'D) นอร์ฟล็อกซาซิน'
    ],
    correctIndex: 2
  }
];
