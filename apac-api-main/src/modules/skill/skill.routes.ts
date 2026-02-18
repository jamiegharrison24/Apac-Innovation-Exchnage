import { Router } from 'express';
import * as skillController from './skill.controller';

const router = Router();
router.get('/', skillController.fetchAllSkills);

export default router;