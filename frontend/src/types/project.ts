export interface Project {
  name: string;
  path: string;
  is_node_project: boolean;
  is_initialized: boolean;
}

export interface ProjectStack{
  profile_id: string;
  database_engine:string;
  additional_dependencies:string[]
}

export interface ProjectConfig{
  schema_version:number;
  name:string;
  framework:string;
  orm:string;
  language:string;
  port:number;

  profile_id:string | null;
  database_engine:string | null;

  additional_dependencies: string[];

  database: Record<string,unknown> | null;

  models:Record<string,unknown>[];
  routes:Record<string,unknown>[];
  controllers:Record<string,unknown>[];
  middlewares:Record<string,unknown>[];
}