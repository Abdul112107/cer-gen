,   const mongoose = require('mongoose');
const validator = require('validator');

// Student entry sub-schema for event database
const StudentEntrySchema = new mongoose.Schema({
    studentNumber: {
        type: String,
        required: [true, 'Student number is required'],
        trim: true,
        validate: {
            validator: function(v) {
                return /^[0-9]{12}$/.test(v); // 12-digit student number format
            },
            message: 'Student number must be 12 digits'
        }
    },
    studentName: {
        type: String,
        required: [true, 'Student name is required'],
        trim: true,
        maxlength: [100, 'Student name cannot exceed 100 characters'],
        validate: {
            validator: function(v) {
                return /^[a-zA-Z\s.-]+$/.test(v); // Only letters, spaces, dots, and hyphens
            },
            message: 'Student name can only contain letters, spaces, dots, and hyphens'
        }
    }
}, { _id: false });

// Download log sub-schema
const DownloadLogSchema = new mongoose.Schema({
    studentNumber: {
        type: String,
        required: true,
        trim: true
    },
    studentName: {
        type: String,
        required: true,
        trim: true
    },
    downloadedAt: {
        type: Date,
        default: Date.now
    },
    ipAddress: {
        type: String,
        trim: true
    },
    userAgent: {
        type: String,
        trim: true
    },
    certificateFileName: {
        type: String,
        trim: true
    }
}, { _id: false });

// Main Event schema
const EventSchema = new mongoose.Schema({
    // Basic event information
    name: {
        type: String,
        required: [true, 'Event name is required'],
        trim: true,
        maxlength: [200, 'Event name cannot exceed 200 characters'],
        minlength: [3, 'Event name must be at least 3 characters']
    },
    
    description: {
        type: String,
        required: [true, 'Event description is required'],
        trim: true,
        maxlength: [1000, 'Event description cannot exceed 1000 characters'],
        minlength: [10, 'Event description must be at least 10 characters']
    },
    
    eventId: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        validate: {
            validator: function(v) {
                return /^[a-z0-9-]+$/.test(v);
            },
            message: 'Event ID can only contain lowercase letters, numbers, and hyphens'
        }
    },
    
    // Event status and configuration
    status: {
        type: String,
        enum: {
            values: ['draft', 'active', 'completed', 'archived'],
            message: '{VALUE} is not a valid event status'
        },
        default: 'draft'
    },
    
    isPublic: {
        type: Boolean,
        default: true
    },
    
    // Certificate information
    certificateTemplate: {
        data: {
            type: String, // Base64 encoded image
            validate: {
                validator: function(v) {
                    if (!v) return true; // Allow empty
                    return v.startsWith('data:image/');
                },
                message: 'Certificate template must be a valid base64 image'
            }
        },
        fileName: {
            type: String,
            trim: true
        },
        fileSize: {
            type: Number,
            max: [10 * 1024 * 1024, 'Certificate template cannot exceed 10MB'] // 10MB limit
        },
        uploadedAt: {
            type: Date,
            default: Date.now
        }
    },
    
    // Student database
    students: {
        type: [StudentEntrySchema],
        default: [],
        validate: {
            validator: function(v) {
                return v.length <= 10000; // Maximum 10,000 students per event
            },
            message: 'Cannot exceed 10,000 students per event'
        }
    },
    
    // External data source
    googleSheetUrl: {
        type: String,
        trim: true,
        validate: {
            validator: function(v) {
                if (!v) return true; // Allow empty
                return validator.isURL(v, {
                    protocols: ['https'],
                    require_protocol: true
                });
            },
            message: 'Google Sheet URL must be a valid HTTPS URL'
        }
    },
    
    // Analytics and tracking
    downloads: {
        type: [DownloadLogSchema],
        default: []
    },
    
    statistics: {
        totalStudents: {
            type: Number,
            default: 0,
            min: 0
        },
        totalDownloads: {
            type: Number,
            default: 0,
            min: 0
        },
        uniqueDownloads: {
            type: Number,
            default: 0,
            min: 0
        },
        lastDownload: {
            type: Date
        }
    },
    
    // Administrative information
    createdBy: {
        type: String,
        required: [true, 'Creator information is required'],
        trim: true
    },
    
    createdDate: {
        type: Date,
        default: Date.now
    },
    
    lastModified: {
        type: Date,
        default: Date.now
    },
    
    modifiedBy: {
        type: String,
        trim: true
    },
    
    // Additional metadata
    tags: [{
        type: String,
        trim: true,
        maxlength: [50, 'Tag cannot exceed 50 characters']
    }],
    
    notes: {
        type: String,
        maxlength: [2000, 'Notes cannot exceed 2000 characters']
    }
    
}, {
    timestamps: true, // Adds createdAt and updatedAt automatically
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Indexes for better query performance
EventSchema.index({ eventId: 1 }, { unique: true });
EventSchema.index({ createdBy: 1 });
EventSchema.index({ status: 1 });
EventSchema.index({ createdDate: -1 });
EventSchema.index({ 'students.studentNumber': 1 });
EventSchema.index({ name: 'text', description: 'text' }); // Text search

// Virtual for student count
EventSchema.virtual('studentCount').get(function() {
    return this.students ? this.students.length : 0;
});

// Virtual for download count
EventSchema.virtual('downloadCount').get(function() {
    return this.downloads ? this.downloads.length : 0;
});

// Pre-save middleware to update statistics
EventSchema.pre('save', function(next) {
    if (this.isModified('students')) {
        this.statistics.totalStudents = this.students.length;
    }
    
    if (this.isModified('downloads')) {
        this.statistics.totalDownloads = this.downloads.length;
        
        // Calculate unique downloads
        const uniqueStudents = new Set(this.downloads.map(d => d.studentNumber));
        this.statistics.uniqueDownloads = uniqueStudents.size;
        
        // Set last download time
        if (this.downloads.length > 0) {
            this.statistics.lastDownload = this.downloads[this.downloads.length - 1].downloadedAt;
        }
    }
    
    this.lastModified = new Date();
    next();
});

// Instance methods
EventSchema.methods.addStudent = function(studentNumber, studentName) {
    // Check if student already exists
    const existingStudent = this.students.find(s => s.studentNumber === studentNumber);
    if (existingStudent) {
        throw new Error('Student with this number already exists in the event');
    }
    
    this.students.push({ studentNumber, studentName });
    return this.save();
};

EventSchema.methods.removeStudent = function(studentNumber) {
    this.students = this.students.filter(s => s.studentNumber !== studentNumber);
    return this.save();
};

EventSchema.methods.addDownload = function(downloadData) {
    this.downloads.push({
        studentNumber: downloadData.studentNumber,
        studentName: downloadData.studentName,
        downloadedAt: new Date(),
        ipAddress: downloadData.ipAddress,
        userAgent: downloadData.userAgent,
        certificateFileName: downloadData.certificateFileName
    });
    return this.save();
};

EventSchema.methods.getStudentByNumber = function(studentNumber) {
    return this.students.find(s => s.studentNumber === studentNumber);
};

EventSchema.methods.hasValidCertificate = function() {
    return this.certificateTemplate && this.certificateTemplate.data;
};

// Static methods
EventSchema.statics.findByEventId = function(eventId) {
    return this.findOne({ eventId: eventId.toLowerCase() });
};

EventSchema.statics.findActiveEvents = function() {
    return this.find({ status: 'active' }).sort({ createdDate: -1 });
};

EventSchema.statics.searchEvents = function(query, options = {}) {
    const searchQuery = {
        $or: [
            { name: { $regex: query, $options: 'i' } },
            { description: { $regex: query, $options: 'i' } },
            { tags: { $in: [new RegExp(query, 'i')] } }
        ]
    };
    
    return this.find(searchQuery)
        .sort(options.sort || { createdDate: -1 })
        .limit(options.limit || 50)
        .skip(options.skip || 0);
};

module.exports = mongoose.model('Event', EventSchema);
