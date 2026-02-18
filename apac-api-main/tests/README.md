# Testing
- Unit testing using jest (at same location of this `.md` file)
- Postman/API testing (`postman/` folder contains configs)

## Jest 

### Set up
1. Create a `apac_test` table in postgres
2. Set the `DATABASE_URL` to the `TEST_DATABASE_URL` temporarily and run `npm run migrate`, `npm run generate` `npm run seed`
3. Revert the `DATABASE_URL` value to the original value (either local database url or prod)
4. Run jest tests with `npm run test`
