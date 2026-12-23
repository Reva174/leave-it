CREATE TABLE `User` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `passwordHash` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `User_email_key` (`email`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `LeaveRequest` (
  `id` VARCHAR(191) NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `originalReason` TEXT NOT NULL,
  `leaveType` ENUM('CASUAL','SICK','EMERGENCY','PERSONAL','FAMILY','REMOTE','HALF_DAY','OTHER') NOT NULL,
  `startDate` DATETIME(3) NULL,
  `endDate` DATETIME(3) NULL,
  `duration` VARCHAR(191) NOT NULL,
  `recipientType` VARCHAR(191) NOT NULL,
  `outputFormat` VARCHAR(191) NOT NULL,
  `selectedTone` VARCHAR(191) NOT NULL,
  `corporateIntensity` INTEGER NOT NULL DEFAULT 2,
  `generatedSubject` VARCHAR(255) NULL,
  `generatedMessage` TEXT NOT NULL,
  `status` ENUM('DRAFT','SENT','APPROVED','REJECTED','PENDING','MODIFIED','WITHDRAWN') NOT NULL DEFAULT 'DRAFT',
  `sentAt` DATETIME(3) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  INDEX `LeaveRequest_userId_createdAt_idx` (`userId`,`createdAt`),
  INDEX `LeaveRequest_userId_status_idx` (`userId`,`status`),
  PRIMARY KEY (`id`),
  CONSTRAINT `LeaveRequest_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `Feedback` (
  `id` VARCHAR(191) NOT NULL,
  `leaveRequestId` VARCHAR(191) NOT NULL,
  `outcome` ENUM('APPROVED','REJECTED','PENDING','MODIFIED','WITHDRAWN') NOT NULL,
  `hrReaction` ENUM('NO_QUESTIONS','CLARIFICATION','DOCUMENTATION','CALLED_DIRECTLY','NO_RESPONSE','OTHER') NOT NULL,
  `funRating` INTEGER NOT NULL,
  `additionalComment` TEXT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `Feedback_leaveRequestId_key` (`leaveRequestId`),
  PRIMARY KEY (`id`),
  CONSTRAINT `Feedback_leaveRequestId_fkey` FOREIGN KEY (`leaveRequestId`) REFERENCES `LeaveRequest` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `UserPreference` (
  `id` VARCHAR(191) NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `preferredTone` VARCHAR(191) NOT NULL DEFAULT 'Professional and polite',
  `preferredFormat` VARCHAR(191) NOT NULL DEFAULT 'Formal email',
  `theme` VARCHAR(191) NOT NULL DEFAULT 'dark',
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `UserPreference_userId_key` (`userId`),
  PRIMARY KEY (`id`),
  CONSTRAINT `UserPreference_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
