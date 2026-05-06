import { Router } from 'express';
import {
  createDeployment,
  deleteDeployment,
  getDeployment,
} from '../controllers/deployments.controller';

const router = Router();

router.post('/', createDeployment);
router.get('/:id', getDeployment);
router.delete('/:id', deleteDeployment);

export default router;
