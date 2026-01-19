
const express = require('express')
const router = express.Router()
const { signup, login, logout, getAllUsers } = require('../controllers/userController')

router.route('/signup').post(signup)
router.route('/login').post(login)
router.route('/logout').get(logout)
router.route('/all-users').get(getAllUsers)
module.exports = router;