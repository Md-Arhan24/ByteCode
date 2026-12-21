const route = require('express').Router();
const {userVerfication} = require('../middlewares/AuthMiddleware');
const {
  getQuestions, addQuestion, updateQuestion, deleteQuestion,addImage,uploadImage,parseForm
} = require('../controllers/questionBankController.js');

route.use(userVerfication); // every question route needs a logged-in user

route.get('/questions', getQuestions);
route.post('/questions/add',parseForm,addQuestion);
route.post('/questions/update',parseForm,updateQuestion);
route.post('/questions/delete', deleteQuestion);


module.exports = route;