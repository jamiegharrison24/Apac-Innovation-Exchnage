'use client';

import { useState, useEffect } from 'react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from '@/components/ui/sheet';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SlidersHorizontal, Loader2 } from 'lucide-react';
import { referenceDataCache } from '@/lib/services/reference-data-cache';
import { ApiSkill } from '@/lib/types/api.types';

export interface SelectedSkill {
  name: string;
  type: 'known' | 'needed';
}

interface FilterSheetProps {
  selectedSkills: SelectedSkill[];
  setSelectedSkills: (skills: SelectedSkill[]) => void;
  selectedGeographies: string[];
  setSelectedGeographies: (geographies: string[]) => void;
  selectedLanguages: string[];
  setSelectedLanguages: (languages: string[]) => void;
  selectedIndustries: string[];
  setSelectedIndustries: (industries: string[]) => void;
  availability: string;
  setAvailability: (availability: string) => void;
}

export default function FilterSheet({
  selectedSkills,
  setSelectedSkills,
  selectedGeographies,
  setSelectedGeographies,
  selectedLanguages,
  setSelectedLanguages,
  selectedIndustries,
  setSelectedIndustries,
  availability,
  setAvailability,
}: FilterSheetProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Internal "draft" state - changes don't apply until user clicks "Apply"
  const [draftSkills, setDraftSkills] =
    useState<SelectedSkill[]>(selectedSkills);
  const [draftGeographies, setDraftGeographies] =
    useState<string[]>(selectedGeographies);
  const [draftLanguages, setDraftLanguages] =
    useState<string[]>(selectedLanguages);
  const [draftIndustries, setDraftIndustries] =
    useState<string[]>(selectedIndustries);
  const [draftAvailability, setDraftAvailability] =
    useState<string>(availability);

  // Skills state
  const [availableSkills, setAvailableSkills] = useState<ApiSkill[]>([]);
  const [skillsSearch, setSkillsSearch] = useState('');
  const [isLoadingSkills, setIsLoadingSkills] = useState(false);

  // Geography state
  const [availableGeographies, setAvailableGeographies] = useState<string[]>(
    [],
  );
  const [geographySearch, setGeographySearch] = useState('');
  const [isLoadingGeographies, setIsLoadingGeographies] = useState(false);

  // Language state
  const [availableLanguages, setAvailableLanguages] = useState<string[]>([]);
  const [languageSearch, setLanguageSearch] = useState('');
  const [isLoadingLanguages, setIsLoadingLanguages] = useState(false);

  // Industry state
  const [availableIndustries, setAvailableIndustries] = useState<string[]>([]);
  const [industrySearch, setIndustrySearch] = useState('');
  const [isLoadingIndustries, setIsLoadingIndustries] = useState(false);

  // Sync draft state when sheet opens
  useEffect(() => {
    if (isOpen) {
      setDraftSkills(selectedSkills);
      setDraftGeographies(selectedGeographies);
      setDraftLanguages(selectedLanguages);
      setDraftIndustries(selectedIndustries);
      setDraftAvailability(availability);
    }
  }, [
    isOpen,
    selectedSkills,
    selectedGeographies,
    selectedLanguages,
    selectedIndustries,
    availability,
  ]);

  // Fetch skills on mount (using cache service)
  useEffect(() => {
    const fetchSkills = async () => {
      setIsLoadingSkills(true);
      try {
        const response = await referenceDataCache.getSkills();
        if (response.success && response.data) {
          setAvailableSkills(response.data);
        }
      } catch (error) {
        console.error('Error fetching skills:', error);
      } finally {
        setIsLoadingSkills(false);
      }
    };

    void fetchSkills();
  }, []);

  // Fetch geographies on mount (using cache service)
  useEffect(() => {
    const fetchGeographies = async () => {
      setIsLoadingGeographies(true);
      try {
        const response = await referenceDataCache.getRegions();
        if (response.success && response.data) {
          setAvailableGeographies(response.data);
        }
      } catch (error) {
        console.error('Error fetching geographies:', error);
      } finally {
        setIsLoadingGeographies(false);
      }
    };

    void fetchGeographies();
  }, []);

  // Fetch languages on mount (using cache service)
  useEffect(() => {
    const fetchLanguages = async () => {
      setIsLoadingLanguages(true);
      try {
        const response = await referenceDataCache.getLanguages();
        if (response.success && response.data) {
          setAvailableLanguages(response.data);
        }
      } catch (error) {
        console.error('Error fetching languages:', error);
      } finally {
        setIsLoadingLanguages(false);
      }
    };

    void fetchLanguages();
  }, []);

  // Fetch industries on mount (using cache service)
  useEffect(() => {
    const fetchIndustries = async () => {
      setIsLoadingIndustries(true);
      try {
        const response = await referenceDataCache.getIndustries();
        if (response.success && response.data) {
          setAvailableIndustries(response.data);
        }
      } catch (error) {
        console.error('Error fetching industries:', error);
      } finally {
        setIsLoadingIndustries(false);
      }
    };

    void fetchIndustries();
  }, []);

  // Filter helpers
  const filterSkills = (skills: ApiSkill[], searchQuery: string) => {
    if (!searchQuery.trim()) return skills;
    const query = searchQuery.toLowerCase();
    return skills.filter((skill) => skill.name.toLowerCase().includes(query));
  };

  const filterGeographies = (geographies: string[], searchQuery: string) => {
    if (!searchQuery.trim()) return geographies;
    const query = searchQuery.toLowerCase();
    return geographies.filter((geo) => geo.toLowerCase().includes(query));
  };

  const filterLanguages = (languages: string[], searchQuery: string) => {
    if (!searchQuery.trim()) return languages;
    const query = searchQuery.toLowerCase();
    return languages.filter((lang) => lang.toLowerCase().includes(query));
  };

  const filterIndustries = (industries: string[], searchQuery: string) => {
    if (!searchQuery.trim()) return industries;
    const query = searchQuery.toLowerCase();
    return industries.filter((ind) => ind.toLowerCase().includes(query));
  };

  // Skills handlers - updated to use draft state
  const handleToggleSkill = (
    skillName: string,
    checked: boolean | 'indeterminate',
  ) => {
    if (checked === true) {
      setDraftSkills([...draftSkills, { name: skillName, type: 'known' }]);
    } else {
      setDraftSkills(draftSkills.filter((s) => s.name !== skillName));
    }
  };

  const handleChangeType = (skillName: string, newType: 'known' | 'needed') => {
    setDraftSkills(
      draftSkills.map((s) =>
        s.name === skillName ? { ...s, type: newType } : s,
      ),
    );
  };

  // Geography handlers - updated to use draft state
  const handleToggleGeography = (
    geography: string,
    checked: boolean | 'indeterminate',
  ) => {
    if (checked === true) {
      setDraftGeographies([...draftGeographies, geography]);
    } else {
      setDraftGeographies(draftGeographies.filter((g) => g !== geography));
    }
  };

  // Language handlers - updated to use draft state
  const handleToggleLanguage = (
    language: string,
    checked: boolean | 'indeterminate',
  ) => {
    if (checked === true) {
      setDraftLanguages([...draftLanguages, language]);
    } else {
      setDraftLanguages(draftLanguages.filter((l) => l !== language));
    }
  };

  // Industry handlers
  const handleToggleIndustry = (
    industry: string,
    checked: boolean | 'indeterminate',
  ) => {
    if (checked === true) {
      setDraftIndustries([...draftIndustries, industry]);
    } else {
      setDraftIndustries(draftIndustries.filter((i) => i !== industry));
    }
  };

  // Clear all filters - updated to clear draft state
  const handleClearAll = () => {
    setDraftSkills([]);
    setDraftGeographies([]);
    setDraftLanguages([]);
    setDraftIndustries([]);
    setDraftAvailability('all');
    setSkillsSearch('');
    setGeographySearch('');
    setLanguageSearch('');
    setIndustrySearch('');
  };

  // Apply filters - commits draft changes to actual state
  const handleApply = () => {
    setSelectedSkills(draftSkills);
    setSelectedGeographies(draftGeographies);
    setSelectedLanguages(draftLanguages);
    setSelectedIndustries(draftIndustries);
    setAvailability(draftAvailability);
    setIsOpen(false);
  };

  // Calculate total active filters - updated to use draft state
  const getTotalActiveFilters = () => {
    let count = 0;
    count += draftSkills.length;
    count += draftGeographies.length;
    count += draftLanguages.length;
    count += draftIndustries.length;
    if (draftAvailability !== 'all') count += 1;
    return count;
  };

  const totalActiveFilters = getTotalActiveFilters();
  const filteredSkills = filterSkills(availableSkills, skillsSearch);
  const filteredGeographies = filterGeographies(
    availableGeographies,
    geographySearch,
  );
  const filteredLanguages = filterLanguages(availableLanguages, languageSearch);
  const filteredIndustries = filterIndustries(
    availableIndustries,
    industrySearch,
  );

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant='outline' className='gap-2'>
          <SlidersHorizontal className='size-4' />
          <span>Filters</span>
          {selectedSkills.length +
            selectedGeographies.length +
            selectedLanguages.length +
            selectedIndustries.length +
            (availability !== 'all' ? 1 : 0) >
            0 && (
            <Badge variant='secondary' className='ml-1'>
              {selectedSkills.length +
                selectedGeographies.length +
                selectedLanguages.length +
                selectedIndustries.length +
                (availability !== 'all' ? 1 : 0)}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className='w-full overflow-y-auto sm:max-w-xl'>
        <SheetHeader>
          <SheetTitle>Filter Profiles</SheetTitle>
          <SheetDescription>
            Refine your search by skills, location, language, and availability
          </SheetDescription>
        </SheetHeader>

        <div className='py-6'>
          <Accordion
            type='multiple'
            defaultValue={['skills']}
            className='w-full'
          >
            {/* Skills Section */}
            <AccordionItem value='skills'>
              <AccordionTrigger className='text-base font-semibold'>
                <span className='flex items-center gap-2'>
                  Skills
                  {draftSkills.length > 0 && (
                    <Badge variant='secondary' className='ml-0'>
                      {draftSkills.length}
                    </Badge>
                  )}
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <div className='space-y-3'>
                  <Input
                    placeholder='Search skills...'
                    value={skillsSearch}
                    onChange={(e) => setSkillsSearch(e.target.value)}
                    className='h-9'
                  />
                  <div className='max-h-[300px] overflow-y-auto rounded-lg border p-3'>
                    {isLoadingSkills ? (
                      <div className='flex items-center justify-center py-8'>
                        <Loader2 className='size-4 animate-spin text-muted-foreground' />
                        <span className='ml-2 text-sm text-muted-foreground'>
                          Loading skills...
                        </span>
                      </div>
                    ) : filteredSkills.length > 0 ? (
                      <div className='space-y-3'>
                        {filteredSkills.map((skill) => {
                          const selected = draftSkills.find(
                            (s) => s.name === skill.name,
                          );
                          const isChecked = !!selected;

                          return (
                            <div
                              key={skill.id}
                              className='flex items-center gap-2 py-1'
                            >
                              <Checkbox
                                id={`skill-${skill.id}`}
                                checked={isChecked}
                                onCheckedChange={(checked) =>
                                  handleToggleSkill(skill.name, checked)
                                }
                              />
                              <label
                                htmlFor={`skill-${skill.id}`}
                                className='flex-1 cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
                              >
                                {skill.name}
                              </label>

                              {isChecked && (
                                <Select
                                  value={selected.type}
                                  onValueChange={(value: 'known' | 'needed') =>
                                    handleChangeType(skill.name, value)
                                  }
                                >
                                  <SelectTrigger className='h-8 w-[100px]'>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value='known'>Known</SelectItem>
                                    <SelectItem value='needed'>
                                      Needed
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className='py-8 text-center text-sm text-muted-foreground'>
                        No skills found
                      </p>
                    )}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Locations Section */}
            <AccordionItem value='locations'>
              <AccordionTrigger className='text-base font-semibold'>
                <span className='flex items-center gap-2'>
                  Geographic Location
                  {draftGeographies.length > 0 && (
                    <Badge variant='secondary' className='ml-0'>
                      {draftGeographies.length}
                    </Badge>
                  )}
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <div className='space-y-3'>
                  <Input
                    placeholder='Search locations...'
                    value={geographySearch}
                    onChange={(e) => setGeographySearch(e.target.value)}
                    className='h-9'
                  />
                  <div className='max-h-[300px] overflow-y-auto rounded-lg border p-3'>
                    {isLoadingGeographies ? (
                      <div className='flex items-center justify-center py-8'>
                        <Loader2 className='size-4 animate-spin text-muted-foreground' />
                        <span className='ml-2 text-sm text-muted-foreground'>
                          Loading locations...
                        </span>
                      </div>
                    ) : filteredGeographies.length > 0 ? (
                      <div className='space-y-2'>
                        {filteredGeographies.map((geography) => {
                          const isChecked =
                            draftGeographies.includes(geography);

                          return (
                            <div
                              key={geography}
                              className='flex items-center gap-2 py-1'
                            >
                              <Checkbox
                                id={`geography-${geography}`}
                                checked={isChecked}
                                onCheckedChange={(checked) =>
                                  handleToggleGeography(geography, checked)
                                }
                              />
                              <label
                                htmlFor={`geography-${geography}`}
                                className='flex-1 cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
                              >
                                {geography}
                              </label>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className='py-8 text-center text-sm text-muted-foreground'>
                        No locations found
                      </p>
                    )}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Languages Section */}
            <AccordionItem value='languages'>
              <AccordionTrigger className='text-base font-semibold'>
                <span className='flex items-center gap-2'>
                  Languages
                  {draftLanguages.length > 0 && (
                    <Badge variant='secondary' className='ml-0'>
                      {draftLanguages.length}
                    </Badge>
                  )}
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <div className='space-y-3'>
                  <Input
                    placeholder='Search languages...'
                    value={languageSearch}
                    onChange={(e) => setLanguageSearch(e.target.value)}
                    className='h-9'
                  />
                  <div className='max-h-[300px] overflow-y-auto rounded-lg border p-3'>
                    {isLoadingLanguages ? (
                      <div className='flex items-center justify-center py-8'>
                        <Loader2 className='size-4 animate-spin text-muted-foreground' />
                        <span className='ml-2 text-sm text-muted-foreground'>
                          Loading languages...
                        </span>
                      </div>
                    ) : filteredLanguages.length > 0 ? (
                      <div className='space-y-2'>
                        {filteredLanguages.map((language) => {
                          const isChecked = draftLanguages.includes(language);

                          return (
                            <div
                              key={language}
                              className='flex items-center gap-2 py-1'
                            >
                              <Checkbox
                                id={`language-${language}`}
                                checked={isChecked}
                                onCheckedChange={(checked) =>
                                  handleToggleLanguage(language, checked)
                                }
                              />
                              <label
                                htmlFor={`language-${language}`}
                                className='flex-1 cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
                              >
                                {language}
                              </label>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className='py-8 text-center text-sm text-muted-foreground'>
                        No languages found
                      </p>
                    )}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Industries Section */}
            <AccordionItem value='industries'>
              <AccordionTrigger className='text-base font-semibold'>
                <span className='flex items-center gap-2'>
                  Industry Focus
                  {draftIndustries.length > 0 && (
                    <Badge variant='secondary' className='ml-0'>
                      {draftIndustries.length}
                    </Badge>
                  )}
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <div className='space-y-3'>
                  <Input
                    placeholder='Search industries...'
                    value={industrySearch}
                    onChange={(e) => setIndustrySearch(e.target.value)}
                    className='h-9'
                  />
                  <div className='max-h-[300px] overflow-y-auto rounded-lg border p-3'>
                    {isLoadingIndustries ? (
                      <div className='flex items-center justify-center py-8'>
                        <Loader2 className='size-4 animate-spin text-muted-foreground' />
                        <span className='ml-2 text-sm text-muted-foreground'>
                          Loading industries...
                        </span>
                      </div>
                    ) : filteredIndustries.length > 0 ? (
                      <div className='space-y-2'>
                        {filteredIndustries.map((industry) => {
                          const isChecked = draftIndustries.includes(industry);

                          return (
                            <div
                              key={industry}
                              className='flex items-center gap-2 py-1'
                            >
                              <Checkbox
                                id={`industry-${industry}`}
                                checked={isChecked}
                                onCheckedChange={(checked) =>
                                  handleToggleIndustry(industry, checked)
                                }
                              />
                              <label
                                htmlFor={`industry-${industry}`}
                                className='flex-1 cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70'
                              >
                                {industry}
                              </label>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className='py-8 text-center text-sm text-muted-foreground'>
                        No industries found
                      </p>
                    )}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Availability Section */}
            <AccordionItem value='availability'>
              <AccordionTrigger className='text-base font-semibold'>
                <span className='flex items-center gap-2'>
                  Availability
                  {draftAvailability !== 'all' && (
                    <Badge variant='secondary' className='ml-0'>
                      1
                    </Badge>
                  )}
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <div className='space-y-3'>
                  <Select
                    value={draftAvailability}
                    onValueChange={setDraftAvailability}
                  >
                    <SelectTrigger className='h-10 w-full'>
                      <SelectValue placeholder='Select availability' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='all'>All</SelectItem>
                      <SelectItem value='available'>Available</SelectItem>
                      <SelectItem value='limited'>Limited</SelectItem>
                      <SelectItem value='away'>Away</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        <SheetFooter className='gap-2'>
          <Button
            variant='outline'
            onClick={handleClearAll}
            disabled={totalActiveFilters === 0}
          >
            Clear All
          </Button>
          <Button onClick={handleApply}>Apply Filters</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
