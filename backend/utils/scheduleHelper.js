function getWeekType(date) {
  const d = new Date(date);
  const startOfYear = new Date(d.getFullYear(), 0, 1);
  const diff = d - startOfYear;
  const oneWeek = 7 * 24 * 60 * 60 * 1000;
  const weekNumber = Math.ceil((diff / oneWeek) + startOfYear.getDay() / 7);
  return weekNumber % 2 !== 0 ? 'week1' : 'week2';
}

function getDayOfWeek(date) {
  return new Date(date).getDay();
}

function isWeekend(date) {
  const day = getDayOfWeek(date);
  return day === 0 || day === 6;
}

function getMainBatchForDate(date) {
  if (isWeekend(date)) return null;

  const weekType = getWeekType(date);
  const day = getDayOfWeek(date);

  const isMonToWed = day >= 1 && day <= 3;
  const isThurFri = day === 4 || day === 5;

  if (weekType === 'week1') {
    if (isMonToWed) return 'batch1';
    if (isThurFri) return 'batch2';
  } else {
    if (isMonToWed) return 'batch2';
    if (isThurFri) return 'batch1';
  }

  return null;
}

function isEmployeeBatchDay(employeeBatch, date) {
  const mainBatch = getMainBatchForDate(date);
  return mainBatch === employeeBatch;
}

function getValidBookingDate(targetDateStr) {
  const now = new Date();
  const target = new Date(targetDateStr);

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetNormalized = new Date(target.getFullYear(), target.getMonth(), target.getDate());

  if (targetNormalized < today) {
    return { valid: false, message: 'Cannot book for a past date.' };
  }

  if (targetNormalized.getTime() === today.getTime()) {
    if (now.getHours() >= 15) {
      return { valid: false, message: 'After 3 PM, bookings can only be made for the next working day.' };
    }
  }

  return { valid: true };
}

function getNextWorkingDay() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  while (isWeekend(tomorrow)) {
    tomorrow.setDate(tomorrow.getDate() + 1);
  }

  return tomorrow;
}

function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

module.exports = {
  getWeekType,
  getDayOfWeek,
  isWeekend,
  getMainBatchForDate,
  isEmployeeBatchDay,
  getValidBookingDate,
  getNextWorkingDay,
  formatDate,
};
