EXPRESS_SEQUELIZE = {
    "id":"express-sequelize",
    "name":"Express + Sequelize",
    "description":"Servidor REST con base de datos relacionales",

    "runtime": "nodejs",
    "language":"javascript",
    "framework":"express",
    "orm":"sequelize",
    "module_system":"esm",

    "required_dependencies" : [
        "express",
        "sequelize",
        "dotenv"
    ],

    "databases":[
        {
            "id":"mysql",
            "name":"MySQL",
            "dependencies":["mysql2"]
        },
        {
            "id": "postgres",
            "name": "PostgreSQL",
            "dependencies": ["pg", "pg-hstore"]
        },
        {
            "id": "sqlite",
            "name": "SQLite",
            "dependencies": ["sqlite3"]
        }
    ],

    "optional_dependencies":[
        "express-validator",
        "cors",
        "jsonwebtoken",
        "bcrypt",
        "cookie-parser",
        "helmet",
        "multer",
        "morgan"
    ]
} 