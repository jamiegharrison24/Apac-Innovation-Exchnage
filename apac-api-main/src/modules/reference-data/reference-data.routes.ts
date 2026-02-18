import { Router } from 'express';
import { REFERENCE_DATA } from './reference-data.constants';

const router = Router();

// Get all reference data
router.get('/all', (_req, res) => {
  res.json({
    success: true,
    data: REFERENCE_DATA,
  });
});

// Individual endpoints
router.get('/industries', (_req, res) => {
  res.json({
    success: true,
    data: REFERENCE_DATA.industries,
  });
});

router.get('/regions', (_req, res) => {
  res.json({
    success: true,
    data: REFERENCE_DATA.regions,
  });
});

router.get('/languages', (_req, res) => {
  res.json({
    success: true,
    data: REFERENCE_DATA.languages,
  });
});

router.get('/employment-industries', (_req, res) => {
  res.json({
    success: true,
    data: REFERENCE_DATA.employmentIndustries,
  });
});

router.get('/meeting-times', (_req, res) => {
  res.json({
    success: true,
    data: REFERENCE_DATA.meetingTimes,
  });
});

export default router;