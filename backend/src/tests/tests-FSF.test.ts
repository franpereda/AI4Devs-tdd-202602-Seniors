import { validateCandidateData } from '../application/validator';
import { addCandidate } from '../application/services/candidateService';

// ─── Mocks ───────────────────────────────────────────────────────────────────
jest.mock('../domain/models/Candidate');
jest.mock('../domain/models/Education');
jest.mock('../domain/models/WorkExperience');
jest.mock('../domain/models/Resume');

import { Candidate } from '../domain/models/Candidate';
import { Education } from '../domain/models/Education';
import { WorkExperience } from '../domain/models/WorkExperience';
import { Resume } from '../domain/models/Resume';

const MockedCandidate = Candidate as jest.MockedClass<typeof Candidate>;
const MockedEducation = Education as jest.MockedClass<typeof Education>;
const MockedWorkExperience = WorkExperience as jest.MockedClass<typeof WorkExperience>;
const MockedResume = Resume as jest.MockedClass<typeof Resume>;

// ─── Helpers ─────────────────────────────────────────────────────────────────
const validCandidateData = () => ({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
});

// =============================================================================
// FAMILY 1 — Data reception (validation)
// =============================================================================
describe('Family 1 — Data reception (validation)', () => {

    // ── 1.1 Required candidate fields ─────────────────────────────────────────
    describe('1.1 Required candidate fields', () => {

        it('should throw "Invalid name" when firstName is missing', () => {
            const data: any = { lastName: 'Doe', email: 'john@test.com' };
            expect(() => validateCandidateData(data)).toThrow('Invalid name');
        });

        it('should throw "Invalid name" when firstName has only 1 character', () => {
            const data = { ...validCandidateData(), firstName: 'J' };
            expect(() => validateCandidateData(data)).toThrow('Invalid name');
        });

        it('should throw "Invalid name" when firstName exceeds 100 characters', () => {
            const data = { ...validCandidateData(), firstName: 'A'.repeat(101) };
            expect(() => validateCandidateData(data)).toThrow('Invalid name');
        });

        it('should throw "Invalid name" when firstName contains digits', () => {
            const data = { ...validCandidateData(), firstName: 'J0hn' };
            expect(() => validateCandidateData(data)).toThrow('Invalid name');
        });

        it('should NOT throw when firstName contains accented characters or ñ', () => {
            const data = { ...validCandidateData(), firstName: 'José' };
            expect(() => validateCandidateData(data)).not.toThrow();
        });

        it('should throw "Invalid name" when lastName is missing', () => {
            const data: any = { firstName: 'John', email: 'john@test.com' };
            expect(() => validateCandidateData(data)).toThrow('Invalid name');
        });

        it('should throw "Invalid email" when email is missing', () => {
            const data: any = { firstName: 'John', lastName: 'Doe' };
            expect(() => validateCandidateData(data)).toThrow('Invalid email');
        });

        it('should throw "Invalid email" when email has no domain', () => {
            const data = { ...validCandidateData(), email: 'user@' };
            expect(() => validateCandidateData(data)).toThrow('Invalid email');
        });

        it('should NOT throw when all required fields are valid', () => {
            expect(() => validateCandidateData(validCandidateData())).not.toThrow();
        });
    });

    // ── 1.2 Optional candidate fields ─────────────────────────────────────────
    describe('1.2 Optional candidate fields', () => {

        it('should throw "Invalid phone" when phone starts with a non-allowed digit', () => {
            const data = { ...validCandidateData(), phone: '512345678' };
            expect(() => validateCandidateData(data)).toThrow('Invalid phone');
        });

        it('should NOT throw when phone starts with 6', () => {
            const data = { ...validCandidateData(), phone: '612345678' };
            expect(() => validateCandidateData(data)).not.toThrow();
        });

        it('should NOT throw when phone is absent', () => {
            expect(() => validateCandidateData(validCandidateData())).not.toThrow();
        });

        it('should throw "Invalid address" when address exceeds 100 characters', () => {
            const data = { ...validCandidateData(), address: 'A'.repeat(101) };
            expect(() => validateCandidateData(data)).toThrow('Invalid address');
        });

        it('should NOT throw when address is absent', () => {
            expect(() => validateCandidateData(validCandidateData())).not.toThrow();
        });
    });

    // ── 1.3 Education validation ───────────────────────────────────────────────
    describe('1.3 Education validation', () => {

        const withEducation = (edu: object) => ({
            ...validCandidateData(),
            educations: [edu],
        });

        it('should throw "Invalid institution" when institution is missing', () => {
            const data = withEducation({ title: 'CS', startDate: '2020-01-01' });
            expect(() => validateCandidateData(data)).toThrow('Invalid institution');
        });

        it('should throw "Invalid institution" when institution exceeds 100 characters', () => {
            const data = withEducation({ institution: 'A'.repeat(101), title: 'CS', startDate: '2020-01-01' });
            expect(() => validateCandidateData(data)).toThrow('Invalid institution');
        });

        it('should throw "Invalid title" when title is missing', () => {
            const data = withEducation({ institution: 'MIT', startDate: '2020-01-01' });
            expect(() => validateCandidateData(data)).toThrow('Invalid title');
        });

        it('should throw "Invalid date" when startDate has an invalid format', () => {
            const data = withEducation({ institution: 'MIT', title: 'CS', startDate: '19-04-2024' });
            expect(() => validateCandidateData(data)).toThrow('Invalid date');
        });

        it('should throw "Invalid end date" when endDate has an invalid format', () => {
            const data = withEducation({ institution: 'MIT', title: 'CS', startDate: '2020-01-01', endDate: '01/01/2024' });
            expect(() => validateCandidateData(data)).toThrow('Invalid end date');
        });

        it('should NOT throw when endDate is absent', () => {
            const data = withEducation({ institution: 'MIT', title: 'CS', startDate: '2020-01-01' });
            expect(() => validateCandidateData(data)).not.toThrow();
        });

        it('should NOT throw when educations array is absent', () => {
            expect(() => validateCandidateData(validCandidateData())).not.toThrow();
        });
    });

    // ── 1.4 Work experience validation ────────────────────────────────────────
    describe('1.4 Work experience validation', () => {

        const withExperience = (exp: object) => ({
            ...validCandidateData(),
            workExperiences: [exp],
        });

        it('should throw "Invalid company" when company is missing', () => {
            const data = withExperience({ position: 'Dev', startDate: '2020-01-01' });
            expect(() => validateCandidateData(data)).toThrow('Invalid company');
        });

        it('should throw "Invalid position" when position is missing', () => {
            const data = withExperience({ company: 'ACME', startDate: '2020-01-01' });
            expect(() => validateCandidateData(data)).toThrow('Invalid position');
        });

        it('should throw "Invalid description" when description exceeds 200 characters', () => {
            const data = withExperience({
                company: 'ACME',
                position: 'Dev',
                description: 'A'.repeat(201),
                startDate: '2020-01-01',
            });
            expect(() => validateCandidateData(data)).toThrow('Invalid description');
        });

        it('should throw "Invalid date" when startDate has an invalid format', () => {
            const data = withExperience({ company: 'ACME', position: 'Dev', startDate: '01/01/2020' });
            expect(() => validateCandidateData(data)).toThrow('Invalid date');
        });

        it('should NOT throw when workExperiences array is absent', () => {
            expect(() => validateCandidateData(validCandidateData())).not.toThrow();
        });
    });

    // ── 1.5 CV validation ─────────────────────────────────────────────────────
    describe('1.5 CV validation', () => {

        it('should throw "Invalid CV data" when cv has no filePath', () => {
            const data = { ...validCandidateData(), cv: { fileType: 'application/pdf' } };
            expect(() => validateCandidateData(data)).toThrow('Invalid CV data');
        });

        it('should throw "Invalid CV data" when cv has no fileType', () => {
            const data = { ...validCandidateData(), cv: { filePath: '/uploads/cv.pdf' } };
            expect(() => validateCandidateData(data)).toThrow('Invalid CV data');
        });

        it('should throw "Invalid CV data" when cv is a string instead of an object', () => {
            const data = { ...validCandidateData(), cv: 'cv.pdf' };
            expect(() => validateCandidateData(data)).toThrow('Invalid CV data');
        });

        it('should NOT throw when cv is an empty object', () => {
            const data = { ...validCandidateData(), cv: {} };
            expect(() => validateCandidateData(data)).not.toThrow();
        });

        it('should NOT throw when cv is absent', () => {
            expect(() => validateCandidateData(validCandidateData())).not.toThrow();
        });
    });

    // ── 1.6 Edit mode (id present) ────────────────────────────────────────────
    describe('1.6 Edit mode (id present)', () => {

        it('should NOT throw when id is present even if required fields are missing', () => {
            const data = { id: 1 };
            expect(() => validateCandidateData(data)).not.toThrow();
        });
    });
});

// =============================================================================
// FAMILY 2 — Database saving
// =============================================================================
describe('Family 2 — Database saving', () => {

    const savedCandidateMock = { id: 1, firstName: 'John', lastName: 'Doe', email: 'john@test.com' };

    const validPayload = () => ({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@test.com',
    });

    let mockCandidateSave: jest.Mock;

    beforeEach(() => {
        jest.clearAllMocks();

        mockCandidateSave = jest.fn().mockResolvedValue(savedCandidateMock);

        MockedCandidate.mockImplementation((): any => ({
            save: mockCandidateSave,
            education: [],
            workExperience: [],
            resumes: [],
        }));

        MockedEducation.mockImplementation((): any => ({
            save: jest.fn().mockResolvedValue({ id: 10 }),
            candidateId: undefined,
        }));

        MockedWorkExperience.mockImplementation((): any => ({
            save: jest.fn().mockResolvedValue({ id: 20 }),
            candidateId: undefined,
        }));

        MockedResume.mockImplementation((): any => ({
            save: jest.fn().mockResolvedValue({ id: 30 }),
            candidateId: undefined,
        }));
    });

    // ── 2.1 Base candidate saving ─────────────────────────────────────────────
    describe('2.1 Base candidate saving', () => {

        it('should call Candidate.save() once when adding a valid candidate', async () => {
            await addCandidate(validPayload());
            expect(mockCandidateSave).toHaveBeenCalledTimes(1);
        });

        it('should return the object returned by Candidate.save()', async () => {
            const result = await addCandidate(validPayload());
            expect(result).toEqual(savedCandidateMock);
        });

        it('should instantiate Candidate with the input data', async () => {
            const data = validPayload();
            await addCandidate(data);
            expect(MockedCandidate).toHaveBeenCalledWith(data);
        });
    });

    // ── 2.2 Education saving ──────────────────────────────────────────────────
    describe('2.2 Education saving', () => {

        it('should call Education.save() once per education entry', async () => {
            const educationSave = jest.fn().mockResolvedValue({ id: 10 });
            MockedEducation.mockImplementation((): any => ({
                save: educationSave,
                candidateId: undefined,
            }));

            const data = {
                ...validPayload(),
                educations: [
                    { institution: 'MIT', title: 'CS', startDate: '2020-01-01' },
                    { institution: 'Harvard', title: 'MBA', startDate: '2022-01-01' },
                ],
            };
            await addCandidate(data);
            expect(educationSave).toHaveBeenCalledTimes(2);
        });

        it('should assign the saved candidateId to each education instance', async () => {
            const educationInstance: any = { save: jest.fn().mockResolvedValue({ id: 10 }), candidateId: undefined };
            MockedEducation.mockImplementation(() => educationInstance);

            const data = {
                ...validPayload(),
                educations: [{ institution: 'MIT', title: 'CS', startDate: '2020-01-01' }],
            };
            await addCandidate(data);
            expect(educationInstance.candidateId).toBe(savedCandidateMock.id);
        });

        it('should NOT call Education.save() when educations is absent', async () => {
            const educationSave = jest.fn();
            MockedEducation.mockImplementation((): any => ({ save: educationSave, candidateId: undefined }));

            await addCandidate(validPayload());
            expect(educationSave).not.toHaveBeenCalled();
        });
    });

    // ── 2.3 Work experience saving ────────────────────────────────────────────
    describe('2.3 Work experience saving', () => {

        it('should call WorkExperience.save() once with the correct candidateId', async () => {
            const workExpInstance: any = { save: jest.fn().mockResolvedValue({ id: 20 }), candidateId: undefined };
            MockedWorkExperience.mockImplementation(() => workExpInstance);

            const data = {
                ...validPayload(),
                workExperiences: [{ company: 'ACME', position: 'Dev', startDate: '2021-01-01' }],
            };
            await addCandidate(data);
            expect(workExpInstance.save).toHaveBeenCalledTimes(1);
            expect(workExpInstance.candidateId).toBe(savedCandidateMock.id);
        });

        it('should NOT call WorkExperience.save() when workExperiences is absent', async () => {
            const workExpSave = jest.fn();
            MockedWorkExperience.mockImplementation((): any => ({ save: workExpSave, candidateId: undefined }));

            await addCandidate(validPayload());
            expect(workExpSave).not.toHaveBeenCalled();
        });
    });

    // ── 2.4 CV (Resume) saving ────────────────────────────────────────────────
    describe('2.4 CV saving', () => {

        it('should call Resume.save() once with the correct candidateId when cv is valid', async () => {
            const resumeInstance: any = { save: jest.fn().mockResolvedValue({ id: 30 }), candidateId: undefined };
            MockedResume.mockImplementation(() => resumeInstance);

            const data = {
                ...validPayload(),
                cv: { filePath: '/uploads/cv.pdf', fileType: 'application/pdf' },
            };
            await addCandidate(data);
            expect(resumeInstance.save).toHaveBeenCalledTimes(1);
            expect(resumeInstance.candidateId).toBe(savedCandidateMock.id);
        });

        it('should NOT call Resume.save() when cv is an empty object', async () => {
            const resumeSave = jest.fn();
            MockedResume.mockImplementation((): any => ({ save: resumeSave, candidateId: undefined }));

            await addCandidate({ ...validPayload(), cv: {} });
            expect(resumeSave).not.toHaveBeenCalled();
        });

        it('should NOT call Resume.save() when cv is absent', async () => {
            const resumeSave = jest.fn();
            MockedResume.mockImplementation((): any => ({ save: resumeSave, candidateId: undefined }));

            await addCandidate(validPayload());
            expect(resumeSave).not.toHaveBeenCalled();
        });
    });

    // ── 2.5 Database error handling ───────────────────────────────────────────
    describe('2.5 Database error handling', () => {

        it('should throw "The email already exists in the database" on Prisma P2002 unique constraint error', async () => {
            mockCandidateSave.mockRejectedValue({ code: 'P2002' });
            await expect(addCandidate(validPayload())).rejects.toThrow('The email already exists in the database');
        });

        it('should re-throw the original error for unhandled database errors', async () => {
            const genericError = new Error('Unexpected DB error');
            mockCandidateSave.mockRejectedValue(genericError);
            await expect(addCandidate(validPayload())).rejects.toThrow('Unexpected DB error');
        });

        it('should NOT call Candidate.save() when input validation fails', async () => {
            const invalidData = { firstName: '', lastName: 'Doe', email: 'john@test.com' };
            await expect(addCandidate(invalidData)).rejects.toThrow();
            expect(mockCandidateSave).not.toHaveBeenCalled();
        });
    });
});
