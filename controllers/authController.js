const authService=require('../services/authService')
const isAuthenticated=require('../middleware/authMiddleware')
const logger=require('../utils/logger')

async function  signUpUser(req, res, next) {
  try {
    const {username,password}=req.body
    const user=await authService.signUpUser(username,password)
    logger.info('saving new user')
    res.status(201).json({ message: "User created", user });
  } catch (error) {
    next(err);
  }

}

// authController.js
async function logInUser(req, res, next) {
  try {
    const { username, password } = req.body; // 1. Get data from body
    const result = await authService.loginUser(username, password); // 2. Call function
    
    // Check if result is an error string or an object
    if (typeof result === 'string') {
      return res.status(401).send(result);
    }

    logger.info('User authenticated via JWT');
    res.json(result); // 3. Send back the { user, token }
  } catch (error) {
    next(error);
  }
}

  

async function  logOutUser  (req, res,next) {

   req.logout((err) => {
      if (err) return next(err);
      logger.info('session destoyed from server,cookie removed from browser ')
      logger.info('logged out succesfully')
      res.json({ message: "Logged out" });
    });
}

async function getSignUpForm(req,res){
try {
  logger.info('getting sign up form')
    res.render('sign-up-form')
} catch (error) {
  logger.info('error getting form')
    res.send(error)
}
}
async function getLogInForm(req,res){
try {
  logger.info('getting login form')
    res.render('log-in-form')
} catch (error) {
  logger.info('error getting login form')
    res.send(error)
}
}

module.exports = { signUpUser, logInUser, logOutUser,getLogInForm,getSignUpForm };