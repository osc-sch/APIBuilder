export interface DatabaseEngine {
    id:string;
    name:string;
    dependencies:string[];
}

export interface ServerProfile{
    id:string;
    name:string;
    description:string;

    runtime: string;
    language: string;
    framework: string;
    orm: string;
    module_system: string;

    required_dependencies: string[];
    databases: DatabaseEngine[];
    optional_dependencies: string[];
}