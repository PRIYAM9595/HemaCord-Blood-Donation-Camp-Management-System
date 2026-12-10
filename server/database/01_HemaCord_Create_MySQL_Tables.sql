CREATE TABLE `users` (
    `user_id` VARCHAR(191) NOT NULL,
    `full_name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(254) NOT NULL,
    `password_hash` VARCHAR(191) NOT NULL,
    `role` ENUM('donor', 'organizer', 'admin') NOT NULL DEFAULT 'donor',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`user_id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `donor_profiles` (
    `donor_id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `blood_group` ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
    `city` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `dob` DATETIME(3) NULL,
    `gender` VARCHAR(191) NULL,
    `eligibility_status` ENUM('eligible', 'recovering', 'deferred') NOT NULL DEFAULT 'eligible',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `donor_profiles_user_id_key`(`user_id`),
    INDEX `donor_profiles_city_idx`(`city`),
    INDEX `donor_profiles_blood_group_idx`(`blood_group`),
    PRIMARY KEY (`donor_id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `organizations` (
    `org_id` VARCHAR(191) NOT NULL,
    `org_name` VARCHAR(191) NOT NULL,
    `org_type` ENUM('College', 'Corporate', 'RWA', 'Other') NOT NULL DEFAULT 'College',
    `city` VARCHAR(191) NOT NULL,
    `contact_name` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`org_id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `organization_members` (
    `member_id` VARCHAR(191) NOT NULL,
    `org_id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NOT NULL,
    `role` VARCHAR(191) NOT NULL DEFAULT 'organizer',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `organization_members_org_id_user_id_key`(`org_id`, `user_id`),
    PRIMARY KEY (`member_id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `camp_requests` (
    `request_id` VARCHAR(191) NOT NULL,
    `org_id` VARCHAR(191) NULL,
    `requester_name` VARCHAR(191) NOT NULL,
    `requester_email` VARCHAR(254) NOT NULL,
    `requester_phone` VARCHAR(191) NOT NULL,
    `organisation_name` VARCHAR(191) NOT NULL,
    `org_type` ENUM('College', 'Corporate', 'RWA', 'Other') NOT NULL DEFAULT 'Other',
    `city` VARCHAR(191) NOT NULL,
    `state` VARCHAR(191) NULL,
    `preferred_date` DATETIME(3) NULL,
    `expected_crowd` INTEGER NOT NULL DEFAULT 100,
    `info` LONGTEXT NULL,
    `status` ENUM('pending', 'approved', 'declined') NOT NULL DEFAULT 'pending',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `camp_requests_status_idx`(`status`),
    PRIMARY KEY (`request_id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `camps` (
    `camp_id` VARCHAR(191) NOT NULL,
    `request_id` VARCHAR(191) NULL,
    `org_id` VARCHAR(191) NOT NULL,
    `camp_name` VARCHAR(191) NOT NULL,
    `venue` VARCHAR(191) NOT NULL,
    `city` VARCHAR(191) NOT NULL,
    `blood_bank` VARCHAR(191) NOT NULL,
    `camp_date` DATETIME(3) NOT NULL,
    `capacity` INTEGER NOT NULL DEFAULT 200,
    `expected_crowd` INTEGER NOT NULL DEFAULT 200,
    `actual_crowd` INTEGER NOT NULL DEFAULT 0,
    `units_collected` INTEGER NOT NULL DEFAULT 0,
    `deferred_count` INTEGER NOT NULL DEFAULT 0,
    `first_time_donors` INTEGER NOT NULL DEFAULT 0,
    `status` ENUM('Upcoming', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Upcoming',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `camps_request_id_key`(`request_id`),
    INDEX `camps_status_camp_date_idx`(`status`, `camp_date`),
    INDEX `camps_city_idx`(`city`),
    PRIMARY KEY (`camp_id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `appointments` (
    `appt_id` VARCHAR(191) NOT NULL,
    `donor_id` VARCHAR(191) NOT NULL,
    `camp_id` VARCHAR(191) NOT NULL,
    `time_slot` VARCHAR(191) NOT NULL,
    `booking_status` ENUM('booked', 'cancelled', 'completed') NOT NULL DEFAULT 'booked',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `appointments_donor_id_camp_id_booking_status_idx`(`donor_id`, `camp_id`, `booking_status`),
    PRIMARY KEY (`appt_id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `donations` (
    `donation_id` VARCHAR(191) NOT NULL,
    `appt_id` VARCHAR(191) NULL,
    `donor_id` VARCHAR(191) NOT NULL,
    `camp_id` VARCHAR(191) NOT NULL,
    `donation_date` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `units` INTEGER NOT NULL DEFAULT 1,
    `status` ENUM('completed', 'deferred') NOT NULL DEFAULT 'completed',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `donations_appt_id_key`(`appt_id`),
    INDEX `donations_donor_id_donation_date_idx`(`donor_id`, `donation_date`),
    PRIMARY KEY (`donation_id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `volunteer_applications` (
    `application_id` VARCHAR(191) NOT NULL,
    `user_id` VARCHAR(191) NULL,
    `full_name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(254) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `education` VARCHAR(191) NOT NULL,
    `grad_year` VARCHAR(191) NOT NULL,
    `organization` VARCHAR(191) NOT NULL,
    `city` VARCHAR(191) NOT NULL,
    `why_hemacord` LONGTEXT NOT NULL,
    `referral_source` VARCHAR(191) NOT NULL,
    `personal_contact` VARCHAR(191) NULL,
    `experience` LONGTEXT NULL,
    `preferred_role` VARCHAR(191) NOT NULL DEFAULT 'Camp Volunteer',
    `status` ENUM('pending', 'accepted', 'rejected') NOT NULL DEFAULT 'pending',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`application_id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `contact_messages` (
    `message_id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `email` VARCHAR(254) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `city` VARCHAR(191) NOT NULL,
    `message` LONGTEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`message_id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `donor_profiles` ADD CONSTRAINT `donor_profiles_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `organization_members` ADD CONSTRAINT `organization_members_org_id_fkey` FOREIGN KEY (`org_id`) REFERENCES `organizations`(`org_id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `organization_members` ADD CONSTRAINT `organization_members_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `camp_requests` ADD CONSTRAINT `camp_requests_org_id_fkey` FOREIGN KEY (`org_id`) REFERENCES `organizations`(`org_id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `camps` ADD CONSTRAINT `camps_request_id_fkey` FOREIGN KEY (`request_id`) REFERENCES `camp_requests`(`request_id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `camps` ADD CONSTRAINT `camps_org_id_fkey` FOREIGN KEY (`org_id`) REFERENCES `organizations`(`org_id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `appointments` ADD CONSTRAINT `appointments_donor_id_fkey` FOREIGN KEY (`donor_id`) REFERENCES `donor_profiles`(`donor_id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `appointments` ADD CONSTRAINT `appointments_camp_id_fkey` FOREIGN KEY (`camp_id`) REFERENCES `camps`(`camp_id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `donations` ADD CONSTRAINT `donations_appt_id_fkey` FOREIGN KEY (`appt_id`) REFERENCES `appointments`(`appt_id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `donations` ADD CONSTRAINT `donations_donor_id_fkey` FOREIGN KEY (`donor_id`) REFERENCES `donor_profiles`(`donor_id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `donations` ADD CONSTRAINT `donations_camp_id_fkey` FOREIGN KEY (`camp_id`) REFERENCES `camps`(`camp_id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `volunteer_applications` ADD CONSTRAINT `volunteer_applications_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON DELETE SET NULL ON UPDATE CASCADE;
