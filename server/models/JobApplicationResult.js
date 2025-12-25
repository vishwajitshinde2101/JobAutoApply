/**
 * ======================== JOB APPLICATION RESULT MODEL ========================
 * Sequelize model for storing job application results
 * Tracks each job processed during automation for analytics and auditing
 */

import { DataTypes } from 'sequelize';
import sequelize from '../db/config.js';

const JobApplicationResult = sequelize.define(
    'JobApplicationResult',
    {
        id: {
            type: DataTypes.BIGINT.UNSIGNED,
            primaryKey: true,
            autoIncrement: true,
        },
        userId: {
            type: DataTypes.CHAR(36),
            allowNull: false,
            field: 'user_id',
            references: {
                model: 'users',
                key: 'id',
            },
            onDelete: 'CASCADE',
        },
        datetime: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        pageNumber: {
            type: DataTypes.TINYINT.UNSIGNED,
            allowNull: false,
            field: 'page_number',
        },
        jobNumber: {
            type: DataTypes.STRING(20),
            allowNull: false,
            field: 'job_number',
        },
        companyUrl: {
            type: DataTypes.STRING(512),
            allowNull: false,
            field: 'company_url',
        },
        earlyApplicant: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            field: 'early_applicant',
        },
        keySkillsMatch: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            field: 'key_skills_match',
        },
        locationMatch: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            field: 'location_match',
        },
        experienceMatch: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
            field: 'experience_match',
        },
        matchScore: {
            type: DataTypes.TINYINT.UNSIGNED,
            allowNull: false,
            field: 'match_score',
            validate: {
                min: 0,
                max: 5,
            },
        },
        matchScoreTotal: {
            type: DataTypes.TINYINT.UNSIGNED,
            defaultValue: 5,
            field: 'match_score_total',
        },
        matchStatus: {
            type: DataTypes.ENUM('Good Match', 'Poor Match'),
            allowNull: false,
            field: 'match_status',
        },
        applyType: {
            type: DataTypes.ENUM('Direct Apply', 'External Apply', 'No Apply Button'),
            allowNull: false,
            field: 'apply_type',
        },
        createdAt: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
            field: 'created_at',
        },
        updatedAt: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW,
            field: 'updated_at',
        },
    },
    {
        tableName: 'job_application_results',
        timestamps: true,
        underscored: true,
        indexes: [
            { fields: ['user_id'] },
            { fields: ['datetime'] },
            { fields: ['user_id', 'datetime'] },
            { fields: ['match_score'] },
            { fields: ['match_status'] },
            { fields: ['apply_type'] },
        ],
    }
);

export default JobApplicationResult;
