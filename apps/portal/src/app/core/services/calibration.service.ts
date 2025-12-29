/**
 * BYNOCS Clone - Calibration Service
 * API client for calibration profile management
 */

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';

import { environment } from '../../../../environments/environment';
import type {
    CalibrationProfileResponse,
    SaveCalibrationProfileRequest,
} from '@bynocs/contracts';

const CALIBRATION_STORAGE_KEY = 'bynocs_calibration_profile';

export interface CalibrationData {
    pixelsPerCm: number;
    vaNotation: '6/6' | '20/20';
    leftEye: {
        color: string;
        intensity: number;
    };
    rightEye: {
        color: string;
        intensity: number;
    };
}

@Injectable({
    providedIn: 'root',
})
export class CalibrationService {
    private apiUrl = `${environment.apiUrl}/calibration/profiles`;

    private currentCalibration$ = new BehaviorSubject<CalibrationData | null>(null);

    constructor(private http: HttpClient) {
        this.loadFromStorage();
    }

    /**
     * Get current calibration data (from memory/storage)
     */
    getCurrentCalibration(): CalibrationData | null {
        return this.currentCalibration$.value;
    }

    /**
     * Observable for calibration changes
     */
    get calibration$(): Observable<CalibrationData | null> {
        return this.currentCalibration$.asObservable();
    }

    /**
     * Get all profiles for current user/patient
     */
    getProfiles(patientId?: string): Observable<CalibrationProfileResponse[]> {
        const params = patientId ? { patientId } : {};
        return this.http.get<CalibrationProfileResponse[]>(this.apiUrl, { params });
    }

    /**
     * Get a specific profile by ID
     */
    getProfile(id: string): Observable<CalibrationProfileResponse> {
        return this.http.get<CalibrationProfileResponse>(`${this.apiUrl}/${id}`);
    }

    /**
     * Save or create a calibration profile
     */
    saveProfile(request: SaveCalibrationProfileRequest): Observable<CalibrationProfileResponse> {
        return this.http.post<CalibrationProfileResponse>(this.apiUrl, request).pipe(
            tap(profile => {
                if (profile.isDefault) {
                    this.setCurrentCalibration(this.profileToCalibration(profile));
                }
            }),
        );
    }

    /**
     * Update an existing profile
     */
    updateProfile(id: string, request: SaveCalibrationProfileRequest): Observable<CalibrationProfileResponse> {
        return this.http.put<CalibrationProfileResponse>(`${this.apiUrl}/${id}`, request).pipe(
            tap(profile => {
                if (profile.isDefault) {
                    this.setCurrentCalibration(this.profileToCalibration(profile));
                }
            }),
        );
    }

    /**
     * Delete a profile
     */
    deleteProfile(id: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    /**
     * Set current calibration (used by Activity Player)
     */
    setCurrentCalibration(data: CalibrationData): void {
        this.currentCalibration$.next(data);
        this.saveToStorage(data);
    }

    /**
     * Load default profile and set as current
     */
    loadDefaultProfile(): Observable<CalibrationProfileResponse | null> {
        return this.http.get<CalibrationProfileResponse[]>(this.apiUrl, {
            params: { isDefault: 'true' },
        }).pipe(
            tap(profiles => {
                if (profiles.length > 0) {
                    this.setCurrentCalibration(this.profileToCalibration(profiles[0]));
                }
            }),
        ) as any;
    }

    /**
     * Convert pixels to centimeters using current calibration
     */
    pxToCm(px: number): number {
        const calibration = this.getCurrentCalibration();
        if (!calibration) {
            // Fallback to 96 DPI (38.4 px/cm)
            return px / 38.4;
        }
        return px / calibration.pixelsPerCm;
    }

    /**
     * Convert centimeters to pixels using current calibration
     */
    cmToPx(cm: number): number {
        const calibration = this.getCurrentCalibration();
        if (!calibration) {
            // Fallback to 96 DPI (38.4 px/cm)
            return cm * 38.4;
        }
        return cm * calibration.pixelsPerCm;
    }

    /**
     * Get visual acuity size in pixels for a given logMAR value
     * Formula: Size = 5 * 10^logMAR (in arc minutes)
     */
    logMARToPixels(logMAR: number, viewingDistanceCm: number): number {
        const arcMinutes = 5 * Math.pow(10, logMAR);
        const arcMinutesPerDegree = 60;
        const degrees = arcMinutes / arcMinutesPerDegree;

        // Convert degrees to centimeters at viewing distance
        // Formula: size = 2 * distance * tan(angle/2)
        const sizeInCm = 2 * viewingDistanceCm * Math.tan((degrees * Math.PI) / 360);

        return this.cmToPx(sizeInCm);
    }

    private profileToCalibration(profile: CalibrationProfileResponse): CalibrationData {
        return {
            pixelsPerCm: profile.pixelsPerCm,
            vaNotation: profile.vaNotation,
            leftEye: profile.colorCalibration.leftEye,
            rightEye: profile.colorCalibration.rightEye,
        };
    }

    private loadFromStorage(): void {
        try {
            const stored = localStorage.getItem(CALIBRATION_STORAGE_KEY);
            if (stored) {
                this.currentCalibration$.next(JSON.parse(stored));
            }
        } catch (e) {
            console.warn('Failed to load calibration from storage');
        }
    }

    private saveToStorage(data: CalibrationData): void {
        try {
            localStorage.setItem(CALIBRATION_STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.warn('Failed to save calibration to storage');
        }
    }
}
