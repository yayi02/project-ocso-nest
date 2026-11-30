import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateLocationDto } from './dto/create-location.dto.js';
import { UpdateLocationDto } from './dto/update-location.dto.js';
import { Repository } from 'typeorm';
import { Location } from './entities/location.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Manager } from '../managers/entities/manager.entity.js';

@Injectable()
export class LocationsService {
  constructor(
    @InjectRepository(Location)
    private locationRepository: Repository<Location>,
    @InjectRepository(Manager)
    private managerRepository: Repository<Manager>
  ){}
  create(createLocationDto: CreateLocationDto) {
    return this.locationRepository.save(createLocationDto)
  }

  findAll() {
    return this.locationRepository.find()
  }

  async findOne(id: number) {
    const location = await this.locationRepository.findOneBy({
      locationId: id,
    })
    if(!location) throw new NotFoundException();
    return location;
  }

  async update(id: number, updateLocationDto: UpdateLocationDto) {
    this.managerRepository.createQueryBuilder().update.set({location:null}).where("locationId = :id", {id}).execute();
    const location = await this.locationRepository.preload({
      locationId: id,
      ...updateLocationDto
    })

    if(!location) throw new NotFoundException();
    const savedLocation = await this.locationRepository.save(location);

    const updatedManager = await this.managerRepository.preload({
      managerId: updateLocationDto.manager,
      location: location,
    })
    this.managerRepository.save(updatedManager);
    return savedLocation;

  }

  remove(id: number) {
    return this.locationRepository.delete({
      locationId : id
    }) 
  }
}