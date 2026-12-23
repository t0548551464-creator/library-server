const express = require('express');
const { signUp, signIn, getAllUsers, updateUser } = require('../controllers/user.controller');
const { checkAuth, checkAdmin, checkSameUser } = require('../middlewares/auth.middleware');
const validateBody = require('../validate');
const { addUserSchema, updateUserSchema } = require('../validations');

const router = express.Router();

router.post('/sign-up', validateBody(addUserSchema), signUp);
router.post('/sign-in', signIn);
router.get('/', checkAuth, checkAdmin, getAllUsers);
router.put('/:id', checkAuth, checkSameUser, validateBody(updateUserSchema), updateUser);
router.patch('/:id', checkAuth, checkSameUser, validateBody(updateUserSchema), updateUser);

module.exports = router;