//so a a basic user authentication requires singup, login and logout.

const route = require('express').Router();
const {userVerfication} = require('../middlewares/AuthMiddleware');
const {signup,login,logout,updateQuote,getUserInfo,getVerify} = require('../controllers/userControllers');
const { googleLogin } = require('../controllers/userControllers');


//the reason to place userVerification at last beacuase we dont was user to verify until it has signup or login.
route.post('/signup',signup);
route.post('/login',login);
route.post('/logout',logout);
route.post('/google', googleLogin);
route.post('/updateQuote',updateQuote);
route.post('/getInfo',getUserInfo);
route.get('/', userVerfication);
route.get('/verify',userVerfication,getVerify);

module.exports = route;


