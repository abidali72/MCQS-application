const User = require('./User');
const TeacherProfile = require('./TeacherProfile');
const StudentProfile = require('./StudentProfile');

// User Associations
if (!User.associations.TeacherProfile) {
    User.hasOne(TeacherProfile, { foreignKey: 'userId' });
}
if (!User.associations.StudentProfile) {
    User.hasOne(StudentProfile, { foreignKey: 'userId' });
}

// TeacherProfile Associations
if (!TeacherProfile.associations.User) {
    TeacherProfile.belongsTo(User, { foreignKey: 'userId' });
}

// StudentProfile Associations
if (!StudentProfile.associations.User) {
    StudentProfile.belongsTo(User, { foreignKey: 'userId' });
}

const ClassQuiz = require('./ClassQuiz');
const TeacherClassQuizResult = require('./TeacherClassQuizResult');
const Quiz = require('./Quiz');
const MCQ = require('./MCQ');

// Quiz Associations
// Quiz Associations
TeacherClassQuizResult.belongsTo(User, { as: 'student', foreignKey: 'studentId' });
User.hasMany(TeacherClassQuizResult, { foreignKey: 'studentId' });

// Quiz Associations
Quiz.hasMany(MCQ, { foreignKey: 'quizId' });
MCQ.belongsTo(Quiz, { foreignKey: 'quizId' });

const Class = require('./Class');
const ClassEnrollment = require('./ClassEnrollment');

// Class Associations
Class.hasMany(ClassEnrollment, { foreignKey: 'classId' });
ClassEnrollment.belongsTo(Class, { foreignKey: 'classId' });

const IELTSQuestion = require('./IELTSQuestion');

const Book = require('./Book');
const Order = require('./Order');
const OrderItem = require('./OrderItem');

const BookCategory = require('./BookCategory');

// Book Store Associations
Order.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Order, { foreignKey: 'userId' });

Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });

OrderItem.belongsTo(Book, { foreignKey: 'bookId' });
Book.hasMany(OrderItem, { foreignKey: 'bookId' });

Book.belongsTo(BookCategory, { foreignKey: 'categoryId', as: 'bookCategory' });
BookCategory.hasMany(Book, { foreignKey: 'categoryId' });

module.exports = {
    User,
    TeacherProfile,
    StudentProfile,
    ClassQuiz,
    TeacherClassQuizResult,
    Quiz,
    MCQ,
    Class,
    ClassEnrollment,
    IELTSQuestion,
    Book,
    Order,
    OrderItem,
    BookCategory
};
