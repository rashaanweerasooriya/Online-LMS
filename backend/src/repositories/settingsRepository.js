const prisma = require('../config/database');
const { SYSTEM_CONFIG_KEY } = require('../constants/defaultSettings');

const settingsRepository = {
  findByKey(key = SYSTEM_CONFIG_KEY) {
    return prisma.systemSetting.findUnique({
      where: { key },
    });
  },

  upsertByKey(value, key = SYSTEM_CONFIG_KEY) {
    return prisma.systemSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  },
};

module.exports = settingsRepository;