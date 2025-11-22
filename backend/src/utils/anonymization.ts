// User profile anonymization utilities
// Ensures no personally identifiable information is sent to LLM

export interface AnonymizedProfile {
    user_id: string;
    diet_type: string;
    allergies: string[];
    health_restrictions: boolean;
    health_restrictions_description?: string | null;
    dislikes: string[];
    goals: string[];
}

export interface UserProfile {
    user_id: string;
    display_name?: string | null;
    email?: string | null;
    phone_number?: string | null;
    diet_type: string;
    allergies: string[];
    health_restrictions: boolean;
    health_restrictions_description?: string | null;
    dislikes: string[];
    goals: string[];
}

export function anonymizeProfile(profile: UserProfile): AnonymizedProfile {
    return {
        user_id: profile.user_id, // Only UUID, no display_name!
        diet_type: profile.diet_type,
        allergies: profile.allergies,
        health_restrictions: profile.health_restrictions,
        health_restrictions_description: profile.health_restrictions_description,
        dislikes: profile.dislikes,
        goals: profile.goals,
        // Explicitly exclude: display_name, email, phone_number
    };
}

export function anonymizeProfiles(profiles: UserProfile[]): AnonymizedProfile[] {
    return profiles.map(anonymizeProfile);
}

