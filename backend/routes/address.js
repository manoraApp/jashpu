import express from 'express';
import {saveAddress,getAddresses,updateAddress,deleteAddress} from '../controllers/addressController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/add', verifyToken, saveAddress);
router.get('/', verifyToken, getAddresses);
router.put('/update/:id', verifyToken, updateAddress);
router.delete('/delete/:id', verifyToken, deleteAddress);

export default router;