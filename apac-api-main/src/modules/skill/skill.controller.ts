import { Request, Response } from 'express';
import * as skillService from './skill.service';

export const fetchAllSkills = async (req: Request, res: Response) => {
  try {
    const skills = await skillService.getAllSkills();
    res.status(200).json(skills);
  } catch (error) {
    console.error('Error fetching skills:', error);
    res.status(500).json({ message: 'Failed to fetch skills' });
  }
};